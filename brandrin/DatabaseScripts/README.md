# Database Scripts

This folder contains SQL scripts for setting up the database schema. Each table has its own script file following the principle of one table per file.

## Scripts

### Service Management Tables

- **01_Services.sql** - Main services table
- **02_ServiceHero.sql** - Hero section data (depends on Services)
- **03_ServiceAbout.sql** - About section data (depends on Services)
- **04_ServiceAboutListItems.sql** - About section list items (depends on ServiceAbout)
- **05_ServicePortfolio.sql** - Portfolio section (depends on Services)
- **06_ServicePortfolioImages.sql** - Portfolio images (depends on ServicePortfolio)
- **07_ServiceWhyChoose.sql** - Why Choose section (depends on Services)
- **08_ServiceWhyChooseFeatures.sql** - Why Choose features (depends on ServiceWhyChoose)
- **09_ServiceAwards.sql** - Awards section (depends on Services)
- **10_ServiceAwardIndustries.sql** - Award industries (depends on ServiceAwards)

### Authentication Tables

- **11_Users.sql** - User authentication table

### Migration Scripts

- **12_AddIsAdminColumn.sql** - Adds IsAdmin column to Users table

### Master Scripts

- **00_CreateAllTables.sql** - Master script to create all tables in correct order
- **02_DropTables.sql** - Drops all tables in reverse dependency order

## Usage

### Using MySQL Command Line

```bash
# Connect to MySQL container
docker exec -it brandrin_mysql mysql -u appuser -papppass brandrindb

# Or run script directly
docker exec -i brandrin_mysql mysql -u appuser -papppass brandrindb < 01_Services.sql
```

### Using MySQL Workbench or Other GUI Tools

1. Connect to MySQL at `localhost:3306`
2. Use credentials: `appuser` / `apppass`
3. Select database: `brandrindb`
4. Run the script `01_CreateTables.sql`

## Entity Framework Migrations

Alternatively, you can use Entity Framework Core migrations:

```bash
# Create migration
dotnet ef migrations add InitialCreate --project brandrin

# Apply migration to database
dotnet ef database update --project brandrin
```

## Database Connection

The application is configured to connect to:
- **Server**: localhost
- **Port**: 3306
- **Database**: brandrindb
- **User**: appuser
- **Password**: apppass

Connection string is configured in `appsettings.json`.

## Image Path Structure

The database schema supports image paths in two formats:

### Service-Specific Paths (New)
```
images/{serviceId}/{category}/{filename}
Example: images/abc123-def456-ghi789/hero/xyz789.jpg
```

### General Paths (Backward Compatible)
```
images/{category}/{filename}
Example: images/hero/xyz789.jpg
```

All image path columns use `VARCHAR(500)` which provides ample space for both formats:
- **ServiceAbout**: `Image1`, `Image2`
- **ServicePortfolioImages**: `ImageUrl`
- **ServiceWhyChooseFeatures**: `Icon`
- **ServiceAwardIndustries**: `Icon`

The table creation scripts include documentation about the image path structure.

