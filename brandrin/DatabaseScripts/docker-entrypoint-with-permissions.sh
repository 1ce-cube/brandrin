#!/bin/bash
set -e

# Get MySQL credentials from environment variables (with defaults)
MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD:-root}
MYSQL_USER=${MYSQL_USER:-appuser}
MYSQL_PASSWORD=${MYSQL_PASSWORD:-apppass}
MYSQL_DATABASE=${MYSQL_DATABASE:-brandrindb}

# Start MySQL in background using the original entrypoint
echo "Starting MySQL..."
docker-entrypoint.sh mysqld "$@" &

# Wait for MySQL to be ready
echo "Waiting for MySQL to be ready..."
for i in {1..60}; do
  if mysqladmin ping -h localhost -u root -p"${MYSQL_ROOT_PASSWORD}" --silent 2>/dev/null; then
    echo "MySQL is ready!"
    break
  fi
  if [ $i -eq 60 ]; then
    echo "MySQL failed to start within 60 seconds"
    exit 1
  fi
  sleep 1
done

# Grant permissions to appuser from any host
echo "Granting permissions to ${MYSQL_USER} from any host..."
mysql -u root -p"${MYSQL_ROOT_PASSWORD}" <<EOF
CREATE USER IF NOT EXISTS '${MYSQL_USER}'@'%' IDENTIFIED BY '${MYSQL_PASSWORD}';
GRANT ALL PRIVILEGES ON ${MYSQL_DATABASE}.* TO '${MYSQL_USER}'@'%';
GRANT ALL PRIVILEGES ON ${MYSQL_DATABASE}.* TO '${MYSQL_USER}'@'localhost';
FLUSH PRIVILEGES;
SELECT 'Permissions granted successfully!' AS Status;
EOF

echo "MySQL is ready and permissions are configured!"

# Wait for MySQL process
wait

