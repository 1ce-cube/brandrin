# Microservices Architecture Guide

## Overview

This document outlines how to refactor the current monolithic application into a microservices architecture following best practices and SOLID principles.

## Current Architecture (Monolithic)

```
brandrin/
├── Controllers/
│   ├── ServicesController.cs      # Service Management API
│   └── AuthController.cs          # Authentication API
├── Models/
│   ├── Service.cs                 # Service entities
│   └── User.cs                    # User entity
├── Repositories/
│   ├── IServiceRepository.cs
│   └── IUserRepository.cs
├── Services/
│   ├── ServiceManagementService.cs
│   └── AuthService.cs
└── Data/
    └── ApplicationDbContext.cs    # Single database context
```

## Proposed Microservices Architecture

### Service Breakdown

1. **Authentication Service** (`brandrin-auth`)
   - User management
   - Login/Registration
   - JWT token generation
   - User profile management

2. **Service Management Service** (`brandrin-services`)
   - Service CRUD operations
   - Service configuration management
   - Service content management

3. **API Gateway** (`brandrin-gateway`)
   - Request routing
   - Authentication/Authorization
   - Rate limiting
   - Load balancing

### Microservices Structure

```
brandrin-microservices/
├── brandrin-gateway/              # API Gateway
│   ├── Controllers/
│   │   └── GatewayController.cs
│   └── Program.cs
│
├── brandrin-auth/                 # Authentication Service
│   ├── Controllers/
│   │   └── AuthController.cs
│   ├── Models/
│   │   └── User.cs
│   ├── Repositories/
│   │   └── IUserRepository.cs
│   ├── Services/
│   │   └── AuthService.cs
│   └── Data/
│       └── AuthDbContext.cs
│
├── brandrin-services/             # Service Management Service
│   ├── Controllers/
│   │   └── ServicesController.cs
│   ├── Models/
│   │   └── Service.cs
│   ├── Repositories/
│   │   └── IServiceRepository.cs
│   ├── Services/
│   │   └── ServiceManagementService.cs
│   └── Data/
│       └── ServiceDbContext.cs
│
└── shared/                        # Shared libraries
    ├── brandrin-common/           # Common DTOs, interfaces
    └── brandrin-contracts/        # Service contracts
```

## Implementation Steps

### Step 1: Create Shared Libraries

#### brandrin-common
Contains shared DTOs, interfaces, and utilities:

```csharp
// Models/DTOs/ServiceConfigDto.cs
namespace brandrin.Common.DTOs;

public class ServiceConfigDto { ... }

// Models/DTOs/AuthDto.cs
namespace brandrin.Common.DTOs;

public class LoginRequest { ... }
public class AuthResponse { ... }
```

#### brandrin-contracts
Contains service contracts and interfaces:

```csharp
// Contracts/IAuthService.cs
namespace brandrin.Contracts;

public interface IAuthService { ... }
```

### Step 2: Extract Authentication Service

1. Create new project: `brandrin-auth`
2. Move authentication-related code:
   - `Models/User.cs`
   - `Repositories/IUserRepository.cs` and `UserRepository.cs`
   - `Services/IAuthService.cs` and `AuthService.cs`
   - `Controllers/AuthController.cs`
3. Create separate `AuthDbContext`
4. Configure separate database or schema

### Step 3: Extract Service Management Service

1. Create new project: `brandrin-services`
2. Move service management code:
   - All Service-related models
   - `Repositories/IServiceRepository.cs` and `ServiceRepository.cs`
   - `Services/IServiceManagementService.cs` and `ServiceManagementService.cs`
   - `Controllers/ServicesController.cs`
3. Create separate `ServiceDbContext`
4. Configure separate database or schema

### Step 4: Create API Gateway

1. Create new project: `brandrin-gateway`
2. Use Ocelot or YARP for routing
3. Configure routes to microservices
4. Implement authentication middleware
5. Add rate limiting and load balancing

### Step 5: Database Strategy

#### Option A: Database per Service (Recommended)
- `auth-db`: User management
- `services-db`: Service management

#### Option B: Shared Database (Not Recommended)
- Single database with separate schemas
- Easier migration but violates microservices principles

### Step 6: Inter-Service Communication

#### Synchronous Communication (HTTP/REST)
- Use for real-time operations
- Service-to-service calls via API Gateway

#### Asynchronous Communication (Message Queue)
- Use for event-driven operations
- Implement with RabbitMQ, Azure Service Bus, or Kafka

## Docker Compose Configuration

```yaml
version: "3.9"

services:
  mysql-auth:
    image: mysql:8.0
    container_name: brandrin_mysql_auth
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: authdb
      MYSQL_USER: appuser
      MYSQL_PASSWORD: apppass
    ports:
      - "3307:3306"

  mysql-services:
    image: mysql:8.0
    container_name: brandrin_mysql_services
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: servicesdb
      MYSQL_USER: appuser
      MYSQL_PASSWORD: apppass
    ports:
      - "3308:3306"

  auth-service:
    build: ./brandrin-auth
    ports:
      - "5001:8080"
    environment:
      - ConnectionStrings__DefaultConnection=Server=mysql-auth;Port=3306;Database=authdb;User=appuser;Password=apppass;
    depends_on:
      - mysql-auth

  services-service:
    build: ./brandrin-services
    ports:
      - "5002:8080"
    environment:
      - ConnectionStrings__DefaultConnection=Server=mysql-services;Port=3306;Database=servicesdb;User=appuser;Password=apppass;
    depends_on:
      - mysql-services

  api-gateway:
    build: ./brandrin-gateway
    ports:
      - "5000:8080"
    depends_on:
      - auth-service
      - services-service
```

## API Gateway Configuration (Ocelot)

```json
{
  "Routes": [
    {
      "DownstreamPathTemplate": "/api/auth/{everything}",
      "DownstreamScheme": "http",
      "DownstreamHostAndPorts": [
        {
          "Host": "auth-service",
          "Port": 8080
        }
      ],
      "UpstreamPathTemplate": "/api/auth/{everything}",
      "UpstreamHttpMethod": [ "GET", "POST", "PUT", "DELETE" ]
    },
    {
      "DownstreamPathTemplate": "/api/services/{everything}",
      "DownstreamScheme": "http",
      "DownstreamHostAndPorts": [
        {
          "Host": "services-service",
          "Port": 8080
        }
      ],
      "UpstreamPathTemplate": "/api/services/{everything}",
      "UpstreamHttpMethod": [ "GET", "POST", "PUT", "DELETE" ],
      "AuthenticationOptions": {
        "AuthenticationProviderKey": "Bearer"
      }
    }
  ],
  "GlobalConfiguration": {
    "BaseUrl": "http://api-gateway:8080"
  }
}
```

## Benefits of Microservices Architecture

1. **Scalability**: Scale each service independently
2. **Technology Diversity**: Use different technologies per service
3. **Fault Isolation**: Failure in one service doesn't affect others
4. **Team Autonomy**: Teams can work independently
5. **Deployment**: Deploy services independently

## Challenges and Solutions

### Challenge 1: Data Consistency
**Solution**: Implement eventual consistency, use distributed transactions or saga pattern

### Challenge 2: Service Discovery
**Solution**: Use service registry (Consul, Eureka) or API Gateway

### Challenge 3: Distributed Tracing
**Solution**: Implement OpenTelemetry or Application Insights

### Challenge 4: Testing
**Solution**: 
- Unit tests per service
- Integration tests with test containers
- Contract testing (Pact)

## Migration Strategy

### Phase 1: Preparation (Current)
- ✅ Split classes into separate files
- ✅ Split SQL scripts
- ✅ Implement authentication
- ✅ Document architecture

### Phase 2: Extract Services
1. Create shared libraries
2. Extract authentication service
3. Extract service management service
4. Test each service independently

### Phase 3: API Gateway
1. Implement API Gateway
2. Configure routing
3. Add authentication middleware
4. Test end-to-end

### Phase 4: Production
1. Deploy to production
2. Monitor services
3. Optimize performance
4. Scale as needed

## Recommended Tools

- **API Gateway**: Ocelot, YARP, Kong
- **Service Discovery**: Consul, Eureka
- **Message Queue**: RabbitMQ, Azure Service Bus, Kafka
- **Monitoring**: Application Insights, Prometheus, Grafana
- **Logging**: Serilog, ELK Stack
- **Container Orchestration**: Kubernetes, Docker Swarm

## Next Steps

1. Review and approve architecture
2. Create shared library projects
3. Extract authentication service
4. Extract service management service
5. Implement API Gateway
6. Set up Docker Compose
7. Test and deploy

## References

- [Microservices Patterns](https://microservices.io/patterns/)
- [.NET Microservices Architecture](https://docs.microsoft.com/en-us/dotnet/architecture/microservices/)
- [Ocelot API Gateway](https://github.com/ThreeMammals/Ocelot)




