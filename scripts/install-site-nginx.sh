#!/usr/bin/env bash
# Validate and atomically install the minecraft.ph16.tv nginx site config.
# Installed to /usr/local/sbin/install-site-nginx.sh on ph16-mc-web (root-owned)
# and invoked via restricted sudo by the deploy user.
set -euo pipefail

if [[ $# -ne 1 ]]; then
    echo "Usage: $0 <staged-conf-path>" >&2
    exit 2
fi

STAGED="$1"
TARGET="/etc/nginx/sites-available/minecraft.ph16.tv.conf"
ENABLED="/etc/nginx/sites-enabled/minecraft.ph16.tv.conf"
BACKUP=""

if [[ "$STAGED" != /tmp/minecraft.ph16.tv.conf.* || "$STAGED" == *".."* ]]; then
    echo "Refusing unexpected staged path: $STAGED" >&2
    exit 1
fi

if [[ ! -f "$STAGED" || -L "$STAGED" ]]; then
    echo "Staged config must be a regular file: $STAGED" >&2
    exit 1
fi

cleanup() {
    rm -f "$STAGED"
    if [[ -n "$BACKUP" && -f "$BACKUP" ]]; then
        rm -f "$BACKUP"
    fi
}
trap cleanup EXIT

if [[ -f "$TARGET" ]]; then
    BACKUP="$(mktemp /tmp/minecraft.ph16.tv.conf.bak.XXXXXX)"
    cp -a "$TARGET" "$BACKUP"
fi

install -o root -g root -m 0644 "$STAGED" "$TARGET"
ln -sfn "$TARGET" "$ENABLED"

if ! nginx -t; then
    echo "nginx -t failed; rolling back config." >&2
    if [[ -n "$BACKUP" && -f "$BACKUP" ]]; then
        install -o root -g root -m 0644 "$BACKUP" "$TARGET"
    else
        rm -f "$ENABLED" "$TARGET"
    fi
    exit 1
fi

systemctl reload nginx
