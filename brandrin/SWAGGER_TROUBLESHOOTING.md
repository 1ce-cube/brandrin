# Swagger 500 Error Troubleshooting

## Issue: 500 Error on /swagger/v1/swagger.json

If you're getting a 500 error when accessing Swagger, follow these steps:

## Quick Fixes

### 1. Restart the Application
The most common cause is that the application needs to be restarted after code changes:
- Stop the running application (Ctrl+C in terminal or stop in Visual Studio)
- Rebuild the project: `dotnet build`
- Start the application again: `dotnet run`

### 2. Check for Compilation Errors
Run the build command to check for errors:
```bash
dotnet build
```

Common issues:
- Missing using statements
- Type mismatches
- Missing dependencies

### 3. Check Application Logs
Look at the console output or application logs for detailed error messages. The 500 error details will show what's causing the Swagger generation to fail.

### 4. Verify Swagger Configuration
Ensure `Program.cs` has:
- `builder.Services.AddEndpointsApiExplorer()`
- `builder.Services.AddSwaggerGen()`
- `app.UseSwagger()` in the pipeline

### 5. Check for IFormFile Issues
If you have file upload endpoints, ensure:
- `using Microsoft.AspNetCore.Http;` is included in `Program.cs`
- `options.MapType<IFormFile>(...)` is configured in SwaggerGen

## Common Causes

### Missing Using Statements
If you see errors about `IFormFile` or `IWebHostEnvironment`:
- Add `using Microsoft.AspNetCore.Http;`
- Add `using Microsoft.AspNetCore.Hosting;`

### Controller Issues
- Ensure all controllers inherit from `ControllerBase` or `Controller`
- Check that all action methods have proper return types
- Verify `[ApiController]` attribute is present

### DTO Issues
- Ensure all DTOs are properly defined
- Check for circular references
- Verify nullable reference types are handled correctly

## Testing

1. **Check if API is running:**
   ```
   http://localhost:5199/api/services
   ```
   Should return data (even if empty array)

2. **Check Swagger JSON directly:**
   ```
   http://localhost:5199/swagger/v1/swagger.json
   ```
   Should return JSON, not 500 error

3. **Check Swagger UI:**
   ```
   http://localhost:5199/swagger
   ```
   Should display Swagger UI

## If Still Not Working

1. Clear build artifacts:
   ```bash
   dotnet clean
   dotnet build
   ```

2. Delete `bin` and `obj` folders and rebuild

3. Check for runtime exceptions in the application startup

4. Verify all NuGet packages are restored:
   ```bash
   dotnet restore
   ```

## Current Configuration

The application is configured with:
- ✅ Swagger enabled in Development
- ✅ JWT authentication support
- ✅ File upload support (IFormFile mapped)
- ✅ Static file serving enabled

If the error persists after restarting, check the application logs for the specific error message.




