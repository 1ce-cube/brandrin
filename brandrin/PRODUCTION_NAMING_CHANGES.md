# Production-Like Naming Changes

## Overview
All test-related names have been updated to production-like naming conventions to mimic production environment even in development.

## Changes Made

### Database Name
- **Old**: `testdb`
- **New**: `brandrindb`

### Docker Container Name
- **Old**: `hostinger_mysql_like`
- **New**: `brandrin_mysql`

## Files Updated

### Configuration Files
- ✅ `appsettings.json` - Connection string updated
- ✅ `docker-compose.yml` - Created with production-like names

### SQL Scripts (All Updated)
- ✅ `DatabaseScripts/01_Services.sql`
- ✅ `DatabaseScripts/02_ServiceHero.sql`
- ✅ `DatabaseScripts/03_ServiceAbout.sql`
- ✅ `DatabaseScripts/04_ServiceAboutListItems.sql`
- ✅ `DatabaseScripts/05_ServicePortfolio.sql`
- ✅ `DatabaseScripts/06_ServicePortfolioImages.sql`
- ✅ `DatabaseScripts/07_ServiceWhyChoose.sql`
- ✅ `DatabaseScripts/08_ServiceWhyChooseFeatures.sql`
- ✅ `DatabaseScripts/09_ServiceAwards.sql`
- ✅ `DatabaseScripts/10_ServiceAwardIndustries.sql`
- ✅ `DatabaseScripts/11_Users.sql`
- ✅ `DatabaseScripts/00_CreateAllTables.sql`
- ✅ `DatabaseScripts/02_DropTables.sql`
- ✅ `DatabaseScripts/01_CreateTables.sql` (legacy file)

### Documentation Files
- ✅ `README.md`
- ✅ `API_SETUP_GUIDE.md`
- ✅ `DatabaseScripts/README.md`

## Updated Connection String

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=brandrindb;User=appuser;Password=apppass;"
  }
}
```

## Updated Docker Commands

### Start MySQL Container
```bash
docker-compose up -d
```

Or manually:
```bash
docker run -d \
  --name brandrin_mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=brandrindb \
  -e MYSQL_USER=appuser \
  -e MYSQL_PASSWORD=apppass \
  -p 3306:3306 \
  mysql:8.0
```

### Run SQL Scripts
```bash
# Connect to database
docker exec -it brandrin_mysql mysql -u appuser -papppass brandrindb

# Run individual table script
docker exec -i brandrin_mysql mysql -u appuser -papppass brandrindb < DatabaseScripts/01_Services.sql

# Run all tables (master script)
docker exec -i brandrin_mysql mysql -u appuser -papppass brandrindb < DatabaseScripts/00_CreateAllTables.sql
```

## Migration Steps

If you have an existing database with the old name:

1. **Backup existing data** (if any):
   ```bash
   docker exec brandrin_mysql mysqldump -u appuser -papppass brandrindb > backup.sql
   ```

2. **Create new database**:
   ```bash
   docker exec -i brandrin_mysql mysql -u appuser -papppass -e "CREATE DATABASE IF NOT EXISTS brandrindb;"
   ```

3. **Restore data** (if needed):
   ```bash
   docker exec -i brandrin_mysql mysql -u appuser -papppass brandrindb < backup.sql
   ```

4. **Update connection string** in `appsettings.json`

5. **Restart application**

## Verification

To verify the changes:

1. Check database exists:
   ```bash
   docker exec -it brandrin_mysql mysql -u appuser -papppass -e "SHOW DATABASES;"
   ```

2. Verify connection string in `appsettings.json`

3. Test application startup - it should connect to `brandrindb`

## Notes

- All SQL scripts now use `brandrindb` as the database name
- Docker container is named `brandrin_mysql` for consistency
- Connection strings have been updated throughout
- Documentation reflects production-like naming

