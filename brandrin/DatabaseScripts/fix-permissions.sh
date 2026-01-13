#!/bin/bash
# Fix MySQL user permissions after container starts
# This script grants appuser permissions from any host

set -e

echo "Waiting for MySQL to be ready..."
until mysqladmin ping -h localhost -u root -proot --silent; do
  sleep 1
done

echo "Granting permissions to appuser from any host..."
mysql -u root -proot <<EOF
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'%';
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'localhost';
FLUSH PRIVILEGES;
EOF

echo "Permissions granted successfully!"


