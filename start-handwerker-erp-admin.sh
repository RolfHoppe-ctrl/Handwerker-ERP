#!/usr/bin/env bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
SERVICE_NAME=handwerker-erp.service
SERVICE_FILE="$ROOT/deploy/$SERVICE_NAME"
TARGET="/etc/systemd/system/$SERVICE_NAME"
REFRESH_SERVICE_NAME=handwerker-erp-refresh.service
REFRESH_SERVICE_FILE="$ROOT/deploy/$REFRESH_SERVICE_NAME"
REFRESH_TARGET="/etc/systemd/system/$REFRESH_SERVICE_NAME"
REFRESH_TIMER_NAME=handwerker-erp-refresh.timer
REFRESH_TIMER_FILE="$ROOT/deploy/$REFRESH_TIMER_NAME"
REFRESH_TIMER_TARGET="/etc/systemd/system/$REFRESH_TIMER_NAME"

if [[ $EUID -ne 0 ]]; then
  echo "This script needs to be run as root or with sudo: sudo $0"
  exit 1
fi

cd "$ROOT/src/backend"

echo "Installing dependencies and building backend..."
npm install
npm run build

echo "Installing systemd service to $TARGET..."
cp "$SERVICE_FILE" "$TARGET"
chmod 644 "$TARGET"

echo "Installing refresh service to $REFRESH_TARGET..."
cp "$REFRESH_SERVICE_FILE" "$REFRESH_TARGET"
chmod 644 "$REFRESH_TARGET"

echo "Installing refresh timer to $REFRESH_TIMER_TARGET..."
cp "$REFRESH_TIMER_FILE" "$REFRESH_TIMER_TARGET"
chmod 644 "$REFRESH_TIMER_TARGET"

systemctl daemon-reload
systemctl enable --now "$SERVICE_NAME"
systemctl enable --now "$REFRESH_TIMER_NAME"

systemctl status "$SERVICE_NAME" --no-pager
systemctl status "$REFRESH_TIMER_NAME" --no-pager
