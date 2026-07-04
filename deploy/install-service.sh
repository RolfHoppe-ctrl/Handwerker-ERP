#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
SERVICE_NAME=handwerker-erp.service
SERVICE_FILE=deploy/${SERVICE_NAME}
TARGET=/etc/systemd/system/${SERVICE_NAME}
REFRESH_SERVICE_NAME=handwerker-erp-refresh.service
REFRESH_SERVICE_FILE=deploy/${REFRESH_SERVICE_NAME}
REFRESH_TARGET=/etc/systemd/system/${REFRESH_SERVICE_NAME}
REFRESH_TIMER_NAME=handwerker-erp-refresh.timer
REFRESH_TIMER_FILE=deploy/${REFRESH_TIMER_NAME}
REFRESH_TIMER_TARGET=/etc/systemd/system/${REFRESH_TIMER_NAME}

if [[ $EUID -ne 0 ]]; then
  echo "This installer must be run as sudo."
  exit 1
fi

cp "$SERVICE_FILE" "$TARGET"
chmod 644 "$TARGET"
cp "$REFRESH_SERVICE_FILE" "$REFRESH_TARGET"
chmod 644 "$REFRESH_TARGET"
cp "$REFRESH_TIMER_FILE" "$REFRESH_TIMER_TARGET"
chmod 644 "$REFRESH_TIMER_TARGET"
systemctl daemon-reload
systemctl enable --now "$SERVICE_NAME"
systemctl enable --now "$REFRESH_TIMER_NAME"
systemctl status "$SERVICE_NAME" --no-pager
systemctl status "$REFRESH_TIMER_NAME" --no-pager
