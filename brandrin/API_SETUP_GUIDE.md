# Service Management API - Setup Guide

## Quick Start

### 1. Start MySQL Docker Container

Ensure your MySQL container is running:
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

### 2. Create Database Tables

Option A: Using SQL Scripts
```bash
docker exec -i brandrin_mysql mysql -u appuser -papppass brandrindb < DatabaseScripts/01_Services.sql
```

Option B: Using Entity Framework (automatic)
The application will automatically create tables on first run using `EnsureCreated()`.

### 3. Run the Application

```bash
cd brandrin
dotnet restore
dotnet run
```

The API will be available at:
- **HTTP**: `http://localhost:5199`
- **Swagger UI**: `http://localhost:5199/swagger`

### 4. Update React Frontend

Update your React app's `.env` file:
```env
VITE_API_BASE_URL=http://localhost:5199/api
```

## API Endpoints

All endpoints are under `/api/services`:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/services` | Get all services |
| GET | `/api/services/{id}` | Get service by ID |
| GET | `/api/services/slug/{slug}` | Get service by slug |
| POST | `/api/services` | Create new service |
| PUT | `/api/services/{id}` | Update service |
| DELETE | `/api/services/{id}` | Delete service |

## Architecture Overview

### SOLID Principles Applied

1. **Single Responsibility Principle (SRP)**
   - Each class has one responsibility
   - `ServiceRepository`: Data access only
   - `ServiceManagementService`: Business logic only
   - `ServiceMapper`: Entity-DTO mapping only

2. **Open/Closed Principle (OCP)**
   - Interfaces allow extension without modification
   - New features can be added by implementing interfaces

3. **Liskov Substitution Principle (LSP)**
   - All implementations follow their interface contracts
   - Repository implementations are interchangeable

4. **Interface Segregation Principle (ISP)**
   - Focused, specific interfaces
   - Clients only depend on what they need

5. **Dependency Inversion Principle (DIP)**
   - High-level modules depend on abstractions (interfaces)
   - All dependencies injected via constructor

### Design Patterns Used

- **Repository Pattern**: Abstracts data access
- **Service Layer Pattern**: Separates business logic from controllers
- **DTO Pattern**: Transfers data between layers
- **Dependency Injection**: Loose coupling

## Project Structure

```
brandrin/
├── Controllers/
│   └── ServicesController.cs          # REST API endpoints
├── Data/
│   └── ApplicationDbContext.cs        # EF Core DbContext
├── DatabaseScripts/                    # SQL scripts folder
│   ├── 01_CreateTables.sql
│   ├── 02_DropTables.sql
│   └── README.md
├── Models/
│   ├── Service.cs                     # Entity models
│   └── DTOs/
│       └── ServiceConfigDto.cs        # Data transfer objects
├── Repositories/
│   ├── IServiceRepository.cs         # Repository interface
│   └── ServiceRepository.cs          # Repository implementation
├── Services/
│   ├── IServiceMapper.cs             # Mapper interface
│   ├── ServiceMapper.cs              # Entity-DTO mapper
│   ├── IServiceManagementService.cs  # Service interface
│   └── ServiceManagementService.cs   # Business logic
├── appsettings.json                   # Configuration
└── Program.cs                         # Application setup
```

## Database Schema

The database consists of 10 tables:

1. **Services** - Main service table
2. **ServiceHero** - Hero section (1:1 with Services)
3. **ServiceAbout** - About section (1:1 with Services)
4. **ServiceAboutListItems** - About list items (1:many with ServiceAbout)
5. **ServicePortfolio** - Portfolio section (1:1 with Services)
6. **ServicePortfolioImages** - Portfolio images (1:many with ServicePortfolio)
7. **ServiceWhyChoose** - Why Choose section (1:1 with Services)
8. **ServiceWhyChooseFeatures** - Why Choose features (1:many with ServiceWhyChoose)
9. **ServiceAwards** - Awards section (1:1 with Services)
10. **ServiceAwardIndustries** - Award industries (1:many with ServiceAwards)

## Testing

### Using Swagger UI

1. Navigate to `http://localhost:5199/swagger`
2. Test endpoints interactively
3. View request/response schemas

### Using cURL

```bash
# Get all services
curl http://localhost:5199/api/services

# Create a service
curl -X POST http://localhost:5199/api/services \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Logo Design",
    "slug": "logo-design",
    "hero": {
      "header": "Logo Design Service",
      "paragraph": "Professional logo design",
      "badgeText": "Logo Design"
    },
    "about": {
      "header": "About Logo Design",
      "paragraph": "We create amazing logos",
      "image1": "",
      "image2": "",
      "listItems": []
    },
    "portfolio": {
      "images": []
    },
    "whyChoose": {
      "header": "Why Choose Us",
      "paragraph": "We are the best",
      "features": []
    },
    "awards": {
      "industries": []
    }
  }'
```

## Troubleshooting

### Database Connection Failed

1. Check MySQL container is running:
   ```bash
   docker ps | grep mysql
   ```

2. Verify connection string in `appsettings.json`

3. Test connection:
   ```bash
   docker exec -it brandrin_mysql mysql -u appuser -papppass brandrindb
   ```

### CORS Issues

If you get CORS errors, ensure:
1. Your React app's origin is in the CORS policy (check `Program.cs`)
2. The API is running on the correct port
3. Update `VITE_API_BASE_URL` in your React app

### Tables Not Created

If tables aren't created automatically:
1. Run the SQL script manually:
   ```bash
   docker exec -i brandrin_mysql mysql -u appuser -papppass brandrindb < DatabaseScripts/01_Services.sql
   ```

2. Or use EF migrations:
   ```bash
   dotnet ef migrations add InitialCreate
   dotnet ef database update
   ```

## Next Steps

1. ✅ Database setup complete
2. ✅ API endpoints created
3. ✅ SOLID principles implemented
4. ✅ SQL scripts provided
5. 🔄 Connect React frontend (update `VITE_API_BASE_URL`)
6. 🔄 Test all CRUD operations
7. 🔄 Add authentication if needed

## Support

For issues or questions, check:
- `README.md` - General documentation
- `DatabaseScripts/README.md` - Database scripts documentation
- Swagger UI - API documentation

