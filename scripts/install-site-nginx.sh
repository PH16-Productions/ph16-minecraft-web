#!/usr/bin/env bash
# Validate and atomically install the minecraft.ph16.tv nginx site config.
# Installed to /usr/local/sbin/install-site-nginx.sh on ph16-mc-web (root-owned)
# and invoked via restricted sudo by the deploy user.
set -euo pipefail

PATH="/usr/sbin:/usr/bin:/sbin:/bin"
umask 077

if [[ $# -ne 1 ]]; then
    echo "Usage: $0 <staged-conf-path>" >&2
    exit 2
fi

readonly STAGED="$1"
readonly TARGET="/etc/nginx/sites-available/minecraft.ph16.tv.conf"
readonly ENABLED="/etc/nginx/sites-enabled/minecraft.ph16.tv.conf"

if [[ ! "$STAGED" =~ ^/tmp/minecraft\.ph16\.tv\.conf\.[A-Za-z0-9_-]{6,32}$ ]]; then
    echo "Refusing unexpected staged path: $STAGED" >&2
    exit 1
fi

if [[ ! -f "$STAGED" || -L "$STAGED" ]]; then
    echo "Staged config must be a regular file: $STAGED" >&2
    exit 1
fi

WORKDIR="$(mktemp -d /tmp/install-site-nginx.XXXXXX)"
chmod 0700 "$WORKDIR"
TARGET_TMP=""
ENABLED_TMP=""

cleanup() {
    rm -f -- "$STAGED"
    if [[ -n "$TARGET_TMP" ]]; then
        rm -f -- "$TARGET_TMP"
    fi
    if [[ -n "$ENABLED_TMP" ]]; then
        rm -f -- "$ENABLED_TMP"
    fi
    if [[ -n "$WORKDIR" && -d "$WORKDIR" ]]; then
        rm -rf -- "$WORKDIR"
    fi
}
trap cleanup EXIT

# Copy staged input atomically without following symlinks (O_NOFOLLOW) and cap at 1 MiB.
CANDIDATE="$WORKDIR/candidate.conf"
dd if="$STAGED" of="$CANDIDATE" iflag=nofollow bs=65536 count=17 status=none
CANDIDATE_BYTES="$(wc -c < "$CANDIDATE")"
if [[ "$CANDIDATE_BYTES" -eq 0 ]]; then
    echo "Staged config is empty: $STAGED" >&2
    exit 1
fi
if [[ "$CANDIDATE_BYTES" -gt 1048576 ]]; then
    echo "Staged config exceeds 1 MiB limit: $STAGED" >&2
    exit 1
fi

HAD_TARGET=0
HAD_ENABLED=0
PREV_ENABLED_TARGET=""

if [[ -f "$TARGET" ]]; then
    HAD_TARGET=1
    cp -p -- "$TARGET" "$WORKDIR/backup.conf"
fi

if [[ -L "$ENABLED" ]]; then
    HAD_ENABLED=1
    PREV_ENABLED_TARGET="$(readlink -- "$ENABLED")"
fi

rollback() {
    if [[ "$HAD_TARGET" -eq 1 ]]; then
        local rb_tmp
        rb_tmp="$(mktemp "/etc/nginx/sites-available/.minecraft.ph16.tv.conf.rollback.XXXXXX")"
        install -o root -g root -m 0644 -- "$WORKDIR/backup.conf" "$rb_tmp"
        mv -f -- "$rb_tmp" "$TARGET"
    else
        rm -f -- "$TARGET"
    fi

    if [[ "$HAD_ENABLED" -eq 1 ]]; then
        local en_tmp
        en_tmp="$(mktemp -u "/etc/nginx/sites-enabled/.minecraft.ph16.tv.conf.rollback.XXXXXX")"
        ln -s -- "$PREV_ENABLED_TARGET" "$en_tmp"
        mv -Tf -- "$en_tmp" "$ENABLED"
    else
        rm -f -- "$ENABLED"
    fi
}

TARGET_TMP="$(mktemp "/etc/nginx/sites-available/.minecraft.ph16.tv.conf.tmp.XXXXXX")"
install -o root -g root -m 0644 -- "$CANDIDATE" "$TARGET_TMP"
mv -f -- "$TARGET_TMP" "$TARGET"
TARGET_TMP=""

ENABLED_TMP="$(mktemp -u "/etc/nginx/sites-enabled/.minecraft.ph16.tv.conf.tmp.XXXXXX")"
ln -s -- "$TARGET" "$ENABLED_TMP"
mv -Tf -- "$ENABLED_TMP" "$ENABLED"
ENABLED_TMP=""

if ! nginx -t; then
    echo "nginx -t failed; rolling back config." >&2
    rollback
    exit 1
fi

if ! systemctl reload nginx; then
    echo "systemctl reload nginx failed; rolling back config." >&2
    rollback
    nginx -t && systemctl reload nginx || true
    exit 1
fi
