#!/bin/bash
# Blue-Green Deployment Script - Standalone Mode

set -e
set -o pipefail

APP_PATH="/home/ubuntu/nextjs-app"
BLUE_PORT=3001
GREEN_PORT=3002
BLUE_DIR="$APP_PATH/blue"
GREEN_DIR="$APP_PATH/green"
CURRENT_LINK="$APP_PATH/current"
LOGS_DIR="$APP_PATH/logs"
LOG_FILE="$LOGS_DIR/deploy.log"

# Ensure logs directory exists
mkdir -p "$LOGS_DIR"

{
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting deployment (Standalone Mode)..."
    
    # Determine which is currently active
    if [ -L "$CURRENT_LINK" ]; then
        CURRENT=$(readlink "$CURRENT_LINK")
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
        # First deployment - use blue
        TARGET_DIR="$BLUE_DIR"
        TARGET_PORT=$BLUE_PORT
        INACTIVE_NAME="blue"
        CURRENT=""
    fi
    
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Deploying to: $INACTIVE_NAME ($TARGET_DIR on port $TARGET_PORT)"
    
    # Stop the target environment if running
    pm2 stop "nextjs-$INACTIVE_NAME" 2>/dev/null || true
    pm2 delete "nextjs-$INACTIVE_NAME" 2>/dev/null || true
    
    # Clean target directory
    rm -rf "$TARGET_DIR"
    mkdir -p "$TARGET_DIR"
    
    # Extract deployment package
    if [ -f /tmp/deploy.tar.gz ]; then
        tar -xzf /tmp/deploy.tar.gz -C "$TARGET_DIR"
    else
        echo "Error: /tmp/deploy.tar.gz not found"
        exit 1
    fi
    
    # Copy environment file
    if [ -f "$APP_PATH/.env.production" ]; then
        cp "$APP_PATH/.env.production" "$TARGET_DIR/.env"
    else
        echo "Warning: $APP_PATH/.env.production not found"
    fi
    
    # Start the new environment using server.js
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting app via node server.js on port $TARGET_PORT..."
    
    # Next.js standalone expects PORT via env
    PORT=$TARGET_PORT pm2 start node --name "nextjs-$INACTIVE_NAME" --cwd "$TARGET_DIR" \
        -- server.js >> "$LOG_FILE" 2>&1
    
    # Wait for app to start
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Waiting for app to start (10 seconds)..."
    sleep 10
    
    # Check if process is running
    if pm2 describe "nextjs-$INACTIVE_NAME" > /dev/null 2>&1; then
        STATUS=$(pm2 describe "nextjs-$INACTIVE_NAME" | grep "status" | head -1)
        echo "[$(date '+%Y-%m-%d %H:%M:%S')] Process status: $STATUS"
    else
        echo "Error: App failed to start"
        pm2 logs "nextjs-$INACTIVE_NAME" --lines 50
        exit 1
    fi
    
    # Switch traffic
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Switching traffic to $INACTIVE_NAME..."
    ln -sfn "$TARGET_DIR" "$CURRENT_LINK"
    sudo -n systemctl reload nginx || systemctl reload nginx || echo "Nginx reload skipped"
    
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Deployment successful!"
    
    # Cleanup old environment
    if [ -n "$CURRENT" ]; then
        sleep 5
        INACTIVE_BASE=$(basename "$CURRENT")
        pm2 stop "nextjs-$INACTIVE_BASE" 2>/dev/null || true
        pm2 delete "nextjs-$INACTIVE_BASE" 2>/dev/null || true
    fi
    
    pm2 save
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Deployment complete!"
    
} 2>&1 | tee -a "$LOG_FILE"