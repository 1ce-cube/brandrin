# Fix MySQL Access Denied Error

## Error Message
```
Access denied for user 'appuser'@'172.18.0.1' (using password: YES)
```

## Problem
The MySQL user `appuser` was created by Docker but only has permissions from `localhost`. When connecting from:
- Docker host machine (IP: 172.18.0.1)
- Other Docker containers
- External applications

You get an access denied error.

## Solutions

### Solution 1: Run the Fix Script (Recommended)

**If MySQL is running in Docker:**
```bash
# Execute the fix script
docker exec -i brandrin_mysql mysql -u root -proot < brandrin/DatabaseScripts/20_FixUserPermissions.sql
```

**If MySQL is running locally:**
```bash
mysql -u root -proot < brandrin/DatabaseScripts/20_FixUserPermissions.sql
```

### Solution 2: Manual MySQL Commands

Connect to MySQL as root:
```bash
docker exec -it brandrin_mysql mysql -u root -proot
```

Then run:
```sql
USE mysql;

-- Create user for any host
CREATE USER IF NOT EXISTS 'appuser'@'%' IDENTIFIED BY 'apppass';
CREATE USER IF NOT EXISTS 'appuser'@'localhost' IDENTIFIED BY 'apppass';

-- Grant privileges
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'%';
GRANT ALL PRIVILEGES ON brandrindb.* TO 'appuser'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;
```

### Solution 3: Check Connection String

**If running .NET app locally (not in Docker):**
- Connection string should use `localhost` or `127.0.0.1`
- Make sure MySQL port 3306 is exposed

**If running .NET app in Docker:**
- Connection string should use `mysql` (service name) not `localhost`
- Both containers must be on the same Docker network

### Solution 4: Recreate MySQL Container

If the above doesn't work, recreate the MySQL container:

```bash
# Stop and remove MySQL container
docker-compose stop mysql
docker-compose rm -f mysql

# Remove the volume (WARNING: This deletes all data!)
docker volume rm brandrin_mysql_data

# Start fresh
docker-compose up -d mysql

# Wait for MySQL to initialize, then run the fix script
sleep 30
docker exec -i brandrin_mysql mysql -u root -proot < brandrin/DatabaseScripts/20_FixUserPermissions.sql
```

## Verify Fix

After running the fix, verify permissions:
```bash
docker exec -it brandrin_mysql mysql -u root -proot -e "SELECT User, Host FROM mysql.user WHERE User = 'appuser';"
```

You should see:
```
+----------+-----------+
| User     | Host      |
+----------+-----------+
| appuser  | %         |
| appuser  | localhost |
+----------+-----------+
```

## Connection String Reference

**For Docker containers:**
```
Server=mysql;Port=3306;Database=brandrindb;User=appuser;Password=apppass;
```

**For local development (app running outside Docker):**
```
Server=localhost;Port=3306;Database=brandrindb;User=appuser;Password=apppass;
```


