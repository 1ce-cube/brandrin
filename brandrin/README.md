# Service Management API

A .NET 8.0 Web API for managing services with Entity Framework Core and MySQL.

## Architecture

This project follows **SOLID principles** and uses a clean architecture pattern:

- **Models**: Entity models and DTOs
- **Data**: DbContext and database configuration
- **Repositories**: Data access layer (Repository Pattern)
- **Services**: Business logic layer
- **Controllers**: API endpoints

## Prerequisites

- .NET 8.0 SDK
- MySQL 8.0 (running in Docker)
- Docker (for MySQL container)

## Database Setup

### Using Docker

The MySQL database is configured to run in Docker. Ensure your Docker container is running:

```bash
docker-compose up -d
```

Or manually start the MySQL container:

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

### Database Scripts

SQL scripts are available in the `DatabaseScripts` folder:

1. **01_CreateTables.sql** - Creates all necessary tables
2. **02_DropTables.sql** - Drops all tables (for cleanup)

To run the scripts:

```bash
# Using MySQL command line
docker exec -i brandrin_mysql mysql -u appuser -papppass brandrindb < DatabaseScripts/01_Services.sql
```

Or use Entity Framework migrations:

```bash
# Create migration
dotnet ef migrations add InitialCreate --project brandrin

# Apply migration
dotnet ef database update --project brandrin
```

## Configuration

Update `appsettings.json` with your database connection string:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=brandrindb;User=appuser;Password=apppass;"
  }
}
```

## Running the Application

```bash
# Restore packages
dotnet restore

# Build
dotnet build

# Run
dotnet run --project brandrin
```

The API will be available at:
- HTTP: `http://localhost:5199`
- HTTPS: `https://localhost:7106`
- Swagger UI: `http://localhost:5199/swagger`

## API Endpoints

### Base URL
```
http://localhost:5199/api
```

### Endpoints

#### 1. Get All Services
```
GET /api/services
```
Returns: `{ services: ServiceConfigDto[] }`

#### 2. Get Service by ID
```
GET /api/services/{id}
```
Returns: `ServiceConfigDto`

#### 3. Get Service by Slug
```
GET /api/services/slug/{slug}
```
Returns: `ServiceConfigDto`

#### 4. Create Service
```
POST /api/services
Body: ServiceConfigDto
```
Returns: `ServiceConfigDto` (with generated ID)

#### 5. Update Service
```
PUT /api/services/{id}
Body: ServiceConfigDto
```
Returns: `ServiceConfigDto`

#### 6. Delete Service
```
DELETE /api/services/{id}
```
Returns: `204 No Content`

## CORS Configuration

The API is configured to allow requests from:
- `http://localhost:5173` (Vite default)
- `http://localhost:3000` (Create React App default)
- `http://localhost:5174` (Alternative Vite port)

To add more origins, update the CORS policy in `Program.cs`.

## Project Structure

```
brandrin/
├── Controllers/
│   └── ServicesController.cs      # API endpoints
├── Data/
│   └── ApplicationDbContext.cs    # EF Core DbContext
├── DatabaseScripts/
│   ├── 01_CreateTables.sql        # Table creation scripts
│   ├── 02_DropTables.sql          # Table drop scripts
│   └── README.md                  # Database scripts documentation
├── Models/
│   ├── Service.cs                 # Entity models
│   └── DTOs/
│       └── ServiceConfigDto.cs    # Data transfer objects
├── Repositories/
│   ├── IServiceRepository.cs      # Repository interface
│   └── ServiceRepository.cs       # Repository implementation
├── Services/
│   ├── IServiceMapper.cs          # Mapper interface
│   ├── ServiceMapper.cs           # Entity-DTO mapper
│   ├── IServiceManagementService.cs
│   └── ServiceManagementService.cs # Business logic
├── appsettings.json               # Configuration
└── Program.cs                     # Application entry point
```

## SOLID Principles Implementation

1. **Single Responsibility**: Each class has one reason to change
   - `ServiceRepository`: Data access only
   - `ServiceManagementService`: Business logic only
   - `ServiceMapper`: Mapping only

2. **Open/Closed**: Open for extension, closed for modification
   - Interfaces allow extension without modifying existing code

3. **Liskov Substitution**: Implementations can be substituted
   - Repository implementations follow interface contracts

4. **Interface Segregation**: Focused interfaces
   - `IServiceRepository`, `IServiceMapper`, `IServiceManagementService`

5. **Dependency Inversion**: Depend on abstractions
   - All dependencies injected via interfaces

## Testing

Use Swagger UI to test the API:
1. Navigate to `http://localhost:5199/swagger`
2. Test each endpoint interactively

## Troubleshooting

### Database Connection Issues

1. Ensure MySQL container is running:
   ```bash
   docker ps | grep mysql
   ```

2. Check connection string in `appsettings.json`

3. Verify database exists:
   ```bash
   docker exec -it brandrin_mysql mysql -u appuser -papppass -e "SHOW DATABASES;"
   ```

### Port Conflicts

If port 3306 is already in use, update the Docker port mapping:
```yaml
ports:
  - "3307:3306"  # Use 3307 instead
```

Then update the connection string accordingly.

## License

This project is part of the Brandrin application.

