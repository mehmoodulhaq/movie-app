#!/bin/bash
# ==============================================================================
# Blue-Green Deployment Script - Standalone Mode with Auto .env and Migrations
# ==============================================================================
# This script manages the transition between two identical environments (blue and green)
# to ensure zero-downtime deployments. It handles app extraction, environment setup,
# database migrations, and traffic switching via Nginx.
# ==============================================================================

# 'set -e' tells the script to exit immediately if any command fails.
# 'set -o pipefail' ensures that if any part of a piped command fails, the whole pipe fails.
set -e
set -o pipefail

# Configuration: Define where the app lives and where logs are stored.
APP_PATH="/home/ubuntu/nextjs-app"
LOGS_DIR="$APP_PATH/logs"
LOG_FILE="$LOGS_DIR/deploy.log"
ENV_SOURCE="/tmp/deploy.env" # This file is transferred from GitHub Actions via SCP.

# Ensure the logs directory exists so we can record the deployment progress.
mkdir -p "$LOGS_DIR"

{
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting deployment (Standalone Mode)..."
    
    # --------------------------------------------------------------------------
    # STEP 1: Determine the Target Environment (Blue or Green)
    # --------------------------------------------------------------------------
    BLUE_PORT=3001
    GREEN_PORT=3002
    BLUE_DIR="$APP_PATH/blue"
    GREEN_DIR="$APP_PATH/green"
    CURRENT_LINK="$APP_PATH/current" # This symlink points to the currently live folder.
    
    # Check if the 'current' symlink exists to see which version is currently live.
    if [ -L "$CURRENT_LINK" ]; then
        CURRENT=$(readlink "$CURRENT_LINK")
        # If 'blue' is currently live, we deploy to 'green'.
        if [[ "$CURRENT" == *"blue"* ]]; then
            TARGET_DIR="$GREEN_DIR"
            TARGET_PORT=$GREEN_PORT
            INACTIVE_NAME="green"
        else
            # If 'green' is live (or it's ambiguous), we deploy to 'blue'.
            TARGET_DIR="$BLUE_DIR"
            TARGET_PORT=$BLUE_PORT
            INACTIVE_NAME="blue"
        fi
    else
        # If this is the first deployment ever, we default to 'blue'.
        TARGET_DIR="$BLUE_DIR"
        TARGET_PORT=$BLUE_PORT
        INACTIVE_NAME="blue"
        CURRENT=""
    fi
    
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Target: $INACTIVE_NAME ($TARGET_DIR on port $TARGET_PORT)"
    
    # --------------------------------------------------------------------------
    # STEP 2: Cleanup Target Environment
    # --------------------------------------------------------------------------
    # Stop and delete any existing PM2 process for the target environment.
    # '2>/dev/null || true' ignores errors if the process doesn't exist.
    pm2 stop "nextjs-$INACTIVE_NAME" 2>/dev/null || true
    pm2 delete "nextjs-$INACTIVE_NAME" 2>/dev/null || true
    
    # Wipe the target directory to ensure we have a clean slate for the new version.
    rm -rf "$TARGET_DIR"
    mkdir -p "$TARGET_DIR"
    
    # --------------------------------------------------------------------------
    # STEP 3: Extract the Deployment Package
    # --------------------------------------------------------------------------
    # The 'deploy.tar.gz' file was uploaded to /tmp by GitHub Actions.
    if [ -f /tmp/deploy.tar.gz ]; then
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] Extracting package..."
        tar -xzf /tmp/deploy.tar.gz -C "$TARGET_DIR"
        rm /tmp/deploy.tar.gz # Clean up the temp tarball.
    else
        echo "Error: /tmp/deploy.tar.gz not found"
        exit 1
    fi
    
    # --------------------------------------------------------------------------
    # STEP 4: Generate .env file in the target folder
    # --------------------------------------------------------------------------
    # 'deploy.env' contains all the secrets passed from GitHub Action secrets.
    if [ -f "$ENV_SOURCE" ]; then
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] Generating .env from source..."
        cp "$ENV_SOURCE" "$TARGET_DIR/.env"
        # Save a copy in the root app path for manual troubleshooting if needed.
        cp "$ENV_SOURCE" "$APP_PATH/.env.production"
        rm "$ENV_SOURCE" # Security: Delete the temporary file containing raw secrets.
    elif [ -f "$APP_PATH/.env.production" ]; then
        # Fallback: Use the last known good environment file if the new one is missing.
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] Using existing .env.production..."
        cp "$APP_PATH/.env.production" "$TARGET_DIR/.env"
    else
        echo "Error: No .env source found! Creation of .env.production is required."
        exit 1
    fi
    
    # --------------------------------------------------------------------------
    # STEP 5: Start New Environment with PM2
    # --------------------------------------------------------------------------
    # We navigate into the new app folder and start 'server.js'.
    # Note: Database migrations are handled IN THE PIPELINE (GitHub Actions)
    # before this script is called, ensuring the DB is ready for the new version.
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting app on port $TARGET_PORT..."
    cd "$TARGET_DIR"
    
    # Export all variables from .env so PM2 and the Node process can see them.
    # We use 'set -a' to mark all variables for export to the environment.
    if [ -f .env ]; then
        set -a
        source .env
        set +a
    fi

    # Pass the TARGET_PORT explicitly to override any default.
    # We use --update-env to ensure the new environment variables are applied.
    PORT=$TARGET_PORT pm2 start node --name "nextjs-$INACTIVE_NAME" --cwd "$TARGET_DIR" \
        --update-env -- server.js >> "$LOG_FILE" 2>&1
    
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Waiting for app to stabilize (10s)..."
    sleep 10
    
    # --------------------------------------------------------------------------
    # STEP 7: Health Check
    # --------------------------------------------------------------------------
    # Check if the local port is responding. This prevents switching to a crashed app.
    if curl -f "http://localhost:$TARGET_PORT/api/health" > /dev/null 2>&1; then
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] Health check passed!"
    else
        echo "Error: Health check failed on port $TARGET_PORT. New app is not responding."
        pm2 logs "nextjs-$INACTIVE_NAME" --lines 50
        exit 1
    fi
    
    # --------------------------------------------------------------------------
    # STEP 8: Switch Traffic (The "Flip")
    # --------------------------------------------------------------------------
    # Update the 'current' symlink to point to the new folder.
    # Then reload Nginx. Nginx is configured to point to 'current', so it
    # automatically picks up the new target port on reload.
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Flipping symbolic link..."
    ln -sfn "$TARGET_DIR" "$CURRENT_LINK"
    sudo systemctl reload nginx
    
    # --------------------------------------------------------------------------
    # STEP 9: Cleanup Old Environment
    # --------------------------------------------------------------------------
    # Now that the new version is live, we can stop the old version to save memory.
    if [ -n "$CURRENT" ]; then
        INACTIVE_BASE=$(basename "$CURRENT")
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] Cleaning up old environment: $INACTIVE_BASE"
        pm2 stop "nextjs-$INACTIVE_BASE" 2>/dev/null || true
        pm2 delete "nextjs-$INACTIVE_BASE" 2>/dev/null || true
    fi
    
    # Save the PM2 process list so it persists across server reboots.
    pm2 save
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Deployment successful!"
    
} 2>&1 | tee -a "$LOG_FILE"