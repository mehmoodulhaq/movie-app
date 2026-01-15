#!/bin/bash
# 'set -e' tells the script to exit immediately if any command fails.
# 'set -o pipefail' ensures that if any part of a piped command fails, the whole pipe fails.
set -e
set -o pipefail

# ------------------------------------------------------------------------------
# CONFIGURATION & GLOBAL VARIABLES
# ------------------------------------------------------------------------------
# APP_PATH: The root directory where all versions of the app are stored.
# LOGS_DIR: Centrally located logs for all deployment attempts.
# ENV_SOURCE: Temporary file from GitHub Actions containing production secrets.
APP_PATH="/home/ubuntu/nextjs-app"
LOGS_DIR="$APP_PATH/logs"
LOG_FILE="$LOGS_DIR/deploy.log" 
ENV_SOURCE="/tmp/deploy.env"

# Ensure the logs directory exists.
mkdir -p "$LOGS_DIR"

# ------------------------------------------------------------------------------
# LOGGING UTILITIES
# ------------------------------------------------------------------------------
# Helper for verbose logging to both the console (via GitHub UI) and the log file.
log_info() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] [INFO] $1" | tee -a "$LOG_FILE"; }
log_error() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] [ERROR] $1" | tee -a "$LOG_FILE" >&2; }

{
    log_info "Starting deployment (Standalone Mode)..."
    
    # --------------------------------------------------------------------------
    # STEP 1: Determine the Target Environment (The Blue-Green Logic)
    # --------------------------------------------------------------------------
    # Blue runs on 3001, Green runs on 3002.
    # We check which one is 'current' and deploy to the OTHER one.
    BLUE_PORT=3001
    GREEN_PORT=3002
    BLUE_DIR="$APP_PATH/blue"
    GREEN_DIR="$APP_PATH/green"
    CURRENT_LINK="$APP_PATH/current"
    
    if [ -L "$CURRENT_LINK" ]; then
        # readlink gets the actual path the 'current' symlink points to.
        CURRENT=$(readlink "$CURRENT_LINK")
        log_info "Current active environment: $CURRENT"
        if [[ "$CURRENT" == *"blue"* ]]; then
            TARGET_DIR="$GREEN_DIR"
            TARGET_PORT=$GREEN_PORT
            INACTIVE_NAME="green"
        else
            TARGET_DIR="$BLUE_DIR"
            TARGET_PORT=$BLUE_PORT
            INACTIVE_NAME="blue"
        fi
    else
        # If this is the first deployment, we start with Blue.
        log_info "No current environment found. Defaulting to blue."
        TARGET_DIR="$BLUE_DIR"
        TARGET_PORT=$BLUE_PORT
        INACTIVE_NAME="blue"
        CURRENT=""
    fi
    
    log_info "Deployment Target: $INACTIVE_NAME ($TARGET_DIR on port $TARGET_PORT)"
    
    # --------------------------------------------------------------------------
    # STEP 2: Cleanup Target Environment
    # --------------------------------------------------------------------------
    # We must stop the old 'inactive' version before we replace its files.
    log_info "Cleaning up any existing PM2 process for nextjs-$INACTIVE_NAME..."
    pm2 stop "nextjs-$INACTIVE_NAME" >> "$LOG_FILE" 2>&1 || true
    pm2 delete "nextjs-$INACTIVE_NAME" >> "$LOG_FILE" 2>&1 || true
    
    # Wipe the directory to ensure no leftover files from previous failed runs.
    log_info "Wiping target directory: $TARGET_DIR"
    rm -rf "$TARGET_DIR"
    mkdir -p "$TARGET_DIR"
    
    # --------------------------------------------------------------------------
    # STEP 3: Extract the Deployment Package
    # --------------------------------------------------------------------------
    # The tarball contains the 'standalone' build folder from Next.js.
    if [ -f /tmp/deploy.tar.gz ]; then
        log_info "Extracting /tmp/deploy.tar.gz..."
        tar -xzf /tmp/deploy.tar.gz -C "$TARGET_DIR"
        rm /tmp/deploy.tar.gz
    else
        log_error "/tmp/deploy.tar.gz not found! Aborting."
        exit 1
    fi
    
    # --------------------------------------------------------------------------
    # STEP 4: Environment Variable Management
    # --------------------------------------------------------------------------
    # We inject the secrets from GitHub into a local .env file.
    if [ -f "$ENV_SOURCE" ]; then
        log_info "Generating .env from $ENV_SOURCE..."
        cp "$ENV_SOURCE" "$TARGET_DIR/.env"
        # We also keep a backup in the root path for manual debugging.
        cp "$ENV_SOURCE" "$APP_PATH/.env.production"
        rm "$ENV_SOURCE"
    elif [ -f "$APP_PATH/.env.production" ]; then
        log_info "Using fallback .env.production from root path."
        cp "$APP_PATH/.env.production" "$TARGET_DIR/.env"
    else
        log_error "No .env source found! Setup cannot continue."
        exit 1
    fi
    
    # --------------------------------------------------------------------------
    # STEP 5: Start New Environment with PM2
    # --------------------------------------------------------------------------
    log_info "Starting app on port $TARGET_PORT..."
    cd "$TARGET_DIR"
    
    # Next.js standalone entry point is 'server.js'.
    log_info "Verifying server.js existence: $(ls -l server.js 2>/dev/null || echo 'NOT FOUND')"
    
    # CRITICAL: Standalone mode doesn't load .env files automatically.
    # We must explicitly export them into the shell environment before starting.
    if [ -f .env ]; then
        log_info "Loading environment variables from .env into shell..."
        set -a; source .env; set +a
    fi

    log_info "Executing PM2 start for standalone node server..."
    # --update-env ensures PM2 picks up the new shell variables we just 'source'd.
    PORT=$TARGET_PORT pm2 start node --name "nextjs-$INACTIVE_NAME" --cwd "$TARGET_DIR" \
        --update-env -- server.js >> "$LOG_FILE" 2>&1
    
    log_info "PM2 Process Status Summary:"
    pm2 show "nextjs-$INACTIVE_NAME" >> "$LOG_FILE" 2>&1
    
    # Give the app some time to initialize (DB connection, etc.) before testing it.
    log_info "Waiting for app to stabilize (10s)..."
    sleep 10
    
    # --------------------------------------------------------------------------
    # STEP 7: Deep Health Check (The Guardrail)
    # --------------------------------------------------------------------------
    # We ping the internal port (3001 or 3002). This must return 'healthy'.
    # If it fails, the traffic WON'T flip, and your site stays on the old version.
    log_info "Performing health check: http://localhost:$TARGET_PORT/api/health"
    HEALTH_RESPONSE=$(curl -s "http://localhost:$TARGET_PORT/api/health" || echo "CURL_FAILED")
    log_info "Health Scan Result: $HEALTH_RESPONSE"

    if [[ "$HEALTH_RESPONSE" == *"\"status\":\"healthy\""* ]]; then
        log_info "Deep health check passed! Connection to DB verified."
    else
        log_error "Health check failed! The new version is not responding correctly."
        log_info "Dumping last 50 lines of app logs for immediate debugging:"
        pm2 logs "nextjs-$INACTIVE_NAME" --lines 50 --nostream >> "$LOG_FILE" 2>&1
        exit 1
    fi
    
    # --------------------------------------------------------------------------
    # STEP 8: Switch Traffic (The "Atomic Flip")
    # --------------------------------------------------------------------------
    # 1. Update the 'current' symlink (fast).
    log_info "Flipping symbolic link: $CURRENT_LINK -> $TARGET_DIR"
    ln -sfn "$TARGET_DIR" "$CURRENT_LINK"
    
    # 2. Reload Nginx to pick up the change (zero downtime).
    log_info "Reloading Nginx config..."
    if sudo systemctl reload nginx; then
        log_info "Nginx reloaded successfully. Traffic is now live on $INACTIVE_NAME."
    else
        log_error "Nginx reload failed! Manual intervention required."
        exit 1
    fi
    
    # --------------------------------------------------------------------------
    # STEP 9: Post-Deployment Cleanup
    # --------------------------------------------------------------------------
    # Now that Version B is live, we can safely kill Version A.
    if [ -n "$CURRENT" ]; then
        INACTIVE_BASE=$(basename "$CURRENT")
        log_info "Stopping previous version: nextjs-$INACTIVE_BASE"
        pm2 stop "nextjs-$INACTIVE_BASE" >> "$LOG_FILE" 2>&1 || true
        pm2 delete "nextjs-$INACTIVE_BASE" >> "$LOG_FILE" 2>&1 || true
    fi
    
    # Ensure PM2 recovers these processes if the EC2 instance reboots.
    pm2 save >> "$LOG_FILE" 2>&1
    log_info "Deployment successful! Site is live on Port $TARGET_PORT. 🚀"
    
} 2>&1 | tee -a "$LOG_FILE"