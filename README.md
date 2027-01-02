# PH16 Minecraft Server Webpage (`minecraft.ph16.tv`)

Static webpage and nginx configuration for the [PH16 Productions](https://ph16.tv/) Minecraft server (`minecraft.ph16.tv`).

## Architecture

* **Static site (`site/` -> `dist/`):** Built with Vite (TypeScript, self-hosted `@fontsource` WOFF2 fonts, and bundled `three` for desktop WebGL) and served by `nginx` inside the dedicated `ph16-mc-web` LXC container (`ph16-mc-web.local.englard.net`, Proxmox CT 131, provisioned via Community-Scripts Debian 13). Listens on HTTP `:80` (for `npmplus` forwarding) and local HTTPS `:443` using the `*.local.englard.net` certificate pushed by `cert-pusher` (`/etc/ssl/local-englard/`).
* **Minecraft server API, Live Map & Discord OAuth (`nginx/minecraft.ph16.tv.conf`):**
  * `/api/*` (`server-version`, `difficulty/world`, `player-cap`) and `/discord/*` (`PH16-Discord` OAuth callback) are reverse-proxied to `http://crafty.local.englard.net:8085` (served by [`tv.ph16.papermchttpserver`](https://github.com/PH16-Productions/tv.ph16.papermchttpserver) and [`tv.ph16.mcdiscord`](https://github.com/PH16-Productions/tv.ph16.mcdiscord)).
  * `/map/` is reverse-proxied to `http://crafty.local.englard.net:8100` (served by [BlueMap](https://bluemap.bluecolored.de/)), with unbuffered SSE streaming for `/map/maps/*/live/*` and a static PH16-branded `/map-offline.html` fallback when PaperMC is restarting.
  * Short proxy timeouts keep the static webpage responsive even while PaperMC is restarting.
  * Unrecognized `Host` headers / SNI are rejected (`444` / `ssl_reject_handshake`), and `X-Forwarded-For` / `X-Forwarded-Proto` are trusted only from `npmplus` (`192.168.1.109`).
* **External TLS & Ingress:** `npmplus` (`npmplus.local.englard.net`, `192.168.1.109`) terminates TLS for `minecraft.ph16.tv` and forwards HTTP traffic to `ph16-mc-web.local.englard.net:80`.

## Local Development

```bash
npm ci
npm run typecheck
npm run build
npm run dev
```

## Deployment

Pushes to `main` (or manual `workflow_dispatch`) run `.github/workflows/deploy.yml` on the repo-scoped self-hosted runner (`self-hosted, linux, x64, pve-z8`):

1. Runs `npm ci`, `npm run typecheck`, and `npm run build` to produce `dist/`.
2. Syncs `dist/` to `/var/www/ph16-minecraft-web/` on `ph16-mc-web.local.englard.net` via `rsync` over SSH as the `deploy` user.
3. Stages `nginx/minecraft.ph16.tv.conf` and installs it through `/usr/local/sbin/install-site-nginx.sh` (runs `nginx -t` with automatic rollback on failure, then reloads `nginx`).
4. Verifies HTTP and HTTPS responses from `ph16-mc-web.local.englard.net` (warning rather than failing if `/api/server-version` returns `502`/`503`/`504` while PaperMC is restarting).

### Required GitHub Environment (`production`) Secrets

| Secret | Purpose |
| --- | --- |
| `DEPLOY_SSH_KEY` | Private ED25519 key for the `deploy` user on `ph16-mc-web` |
| `DEPLOY_KNOWN_HOSTS` | `ssh-keyscan` host key entry for `ph16-mc-web.local.englard.net` |

Optional environment variables: `DEPLOY_HOST` (default `ph16-mc-web.local.englard.net`), `DEPLOY_USER` (default `deploy`).
