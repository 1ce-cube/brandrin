# MySQL Permissions Fix in Docker Compose

## Automatic Fix

The MySQL permissions issue is now **automatically fixed** in docker-compose!

### How It Works

1. **Custom Entrypoint Script**: `docker-entrypoint-with-permissions.sh`
   - Runs after MySQL starts
   - Automatically grants `appuser` permissions from any host (`%`)
   - Works on every container start (not just first initialization)

2. **Docker Compose Configuration**:
   - The entrypoint script is mounted and used automatically
   - No manual intervention needed

### Files

- `docker-entrypoint-with-permissions.sh` - Custom entrypoint that fixes permissions
- `00_InitUserPermissions.sql` - SQL script for first-time initialization (backup)

### Usage

Just start your containers normally:

```bash
docker-compose up -d
```

The permissions will be automatically granted when MySQL starts!

### What Gets Fixed

The script grants permissions to `appuser` from:
- `%` (any host) - Allows connections from Docker containers, host machine, etc.
- `localhost` - Allows local connections

This fixes the error:
```
Access denied for user 'appuser'@'172.18.0.1' (using password: YES)
```

### Environment Variables

The script uses these environment variables (with defaults):
- `MYSQL_ROOT_PASSWORD` (default: `root`)
- `MYSQL_USER` (default: `appuser`)
- `MYSQL_PASSWORD` (default: `apppass`)
- `MYSQL_DATABASE` (default: `brandrindb`)

### Manual Fix (If Needed)

If for some reason the automatic fix doesn't work, you can manually run:

```bash
docker exec -it brandrin_mysql mysql -u root -proot -e "GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'%'; FLUSH PRIVILEGES;"
```


