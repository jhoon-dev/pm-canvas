# Deployment and server configuration

[한국어](DEPLOYMENT.md) · [English web README](../README.en.md)

## Standard Docker deployment

Run the following commands from `web/` with Node.js 22.18 or later and Docker Compose v2.

```sh
npm ci --ignore-scripts
npm run setup -- --email admin@example.com
npm run service:up
```

Setup creates a private `.env`, an MFA key, and authentication settings, and generates the initial administrator password. It preserves an existing `.env`. `service:up` checks directory permissions and existing key copies before starting the app, PostgreSQL 18, and the backup worker. The build context for both images is the repository root. Update custom build commands that still refer to `Dockerfile.backup` to use `web/backup-worker.Dockerfile`.

On Linux the service commands detect the host account's UID/GID. When calling Compose directly, set `PM_RUN_UID` and `PM_RUN_GID` to the values from `id -u` and `id -g`. Deployment commands run as root use 1000:1000 as the default runtime identity and prepare ownership for known dedicated directories. Custom IDs must be nonzero. New directories use mode `0700` and secrets use `0600`. Grant the runtime account access to any additional authentication secrets. Docker Desktop on Windows can use the default identity. Restrict Windows file permissions to the operating account.

Keep `.env`, `config`, `backups`, and `recovery-keys` private. PostgreSQL data lives in the `pgdata` volume. `docker compose down -v` deletes that volume. Changing a database password in `.env` also requires changing the actual database role password. The initial administrator password applies only to account creation.

## HTTPS and base path

Set `PUBLIC_ORIGIN` to your HTTPS origin without a path and `BASE_PATH` to the path prefix, such as `/pmcanvas`. The standard Compose configuration exposes the app on host `127.0.0.1` and publishes no database or backup-worker ports. Adapt `deploy/apache-pmcanvas.conf` or `deploy/nginx-pmcanvas.conf` for your current HTTPS virtual host.

Configure the proxy to overwrite `X-Forwarded-For` and set `TRUSTED_PROXIES` to the addresses of the app's immediate trusted proxies. Manage certificates and the reverse proxy in your deployment. Place any private CA needed by the app in `certs` and set its container path.

## External PostgreSQL

Create a dedicated database and a regular application role. Set `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD` in `.env`.

```sh
docker compose -f compose.external.yml up -d --build
```

The default `PGSSLMODE` is `verify-full`. For a private CA, set `PGSSLROOTCERT` to the mounted certificate, such as `/app/certs/root-ca.crt`. Automated backups of an external database require a separate operations role and the `backups` profile. [Backup and restore-check configuration (Korean)](OPERATIONS.md)

## Running without Docker

Install the locked dependencies with `npm ci --ignore-scripts`, configure PostgreSQL, authentication keys, the public origin, and the initial administrator, then run `npm start`. Convert Docker container paths in `.env` to host paths. A separately operated backup worker needs PostgreSQL command-line tools compatible with the database server.

## Upgrades and restoration

Run `npm run backup` before upgrading and preserve `.env`, `config` and the database volume. Replace the source and lockfile, then run `npm run service:up`. The service applies pending migrations in order and rolls back a failing migration transaction.

For an installation that predates `web/`, back up the database from the old location first. Preserve `.env`, `config/`, `certs/`, `backups/`, and `recovery-keys/` under the new `web/` directory and check any host-relative paths. Reuse the existing keys and keep key recovery copies in external storage separate from the database dump.

The default Compose project is `pmcanvas` and its database volume is `pmcanvas_pgdata`. Reuse any custom project name from the old installation. Before starting the replacement, compare `docker compose config --volumes` with the existing database container's mounts. Run `npm run service:up` from `web/` and verify that it uses the existing volume, settings and keys. Check the app version, existing accounts and project data, then verify backups again.

The restore command creates a new database and stops if that name is already in use. To switch to a verified restore, set `APP_DATABASE` to the new name in `.env` and restart. For a rollback after a schema change, restore the pre-upgrade backup to a new database and run the matching prior app version with the preserved configuration.
