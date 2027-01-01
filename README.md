# PH16 Minecraft Server Webpage (`minecraft.ph16.tv`)

Static webpage and nginx configuration for the [PH16 Productions](https://ph16.tv/) Minecraft server (`minecraft.ph16.tv`).

## Architecture

* **Static site (`site/`):** Served by `nginx` inside the dedicated `ph16-mc-web` LXC container (`ph16-mc-web.local.englard.net`, Proxmox CT 131, provisioned via Community-Scripts Debian 13). Listens on HTTP `:80` (for `npmplus` forwarding) and local HTTPS `:443` using the `*.local.englard.net` certificate pushed by `cert-pusher` (`/etc/ssl/local-englard/`).
* **Minecraft server API & Discord OAuth (`nginx/minecraft.ph16.tv.conf`):**
  * `/api/*` (`server-version`, `difficulty/world`, `player-cap`) and `/discord/*` (`PH16-Discord` OAuth callback) are reverse-proxied to `http://crafty.local.englard.net:8085` (served by [`tv.ph16.papermchttpserver`](https://github.com/PH16-Productions/tv.ph16.papermchttpserver) and [`tv.ph16.mcdiscord`](https://github.com/PH16-Productions/tv.ph16.mcdiscord)).
  * Short proxy timeouts keep the static webpage responsive even while PaperMC is restarting.
* **External TLS & Ingress:** `npmplus` terminates TLS for `minecraft.ph16.tv` and forwards HTTP traffic to `ph16-mc-web.local.englard.net:80`.

## Deployment

Pushes to `main` (or manual `workflow_dispatch`) run `.github/workflows/deploy.yml` on the repo-scoped self-hosted runner (`self-hosted, linux, x64, pve-z8`):

1. Syncs `site/` to `/var/www/ph16-minecraft-web/` on `ph16-mc-web.local.englard.net` via `rsync` over SSH as the `deploy` user.
2. Stages `nginx/minecraft.ph16.tv.conf` and installs it through `/usr/local/sbin/install-site-nginx.sh` (runs `nginx -t` with automatic rollback on failure, then reloads `nginx`).
3. Verifies HTTP responses from `ph16-mc-web.local.englard.net`.

### Required GitHub Environment (`production`) Secrets

| Secret | Purpose |
| --- | --- |
| `DEPLOY_SSH_KEY` | Private ED25519 key for the `deploy` user on `ph16-mc-web` |
| `DEPLOY_KNOWN_HOSTS` | `ssh-keyscan` host key entry for `ph16-mc-web.local.englard.net` |

Optional environment variables: `DEPLOY_HOST` (default `ph16-mc-web.local.englard.net`), `DEPLOY_USER` (default `deploy`).
