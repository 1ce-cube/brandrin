using Microsoft.AspNetCore.Http;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;
using System;

namespace brandrin.Filters;

/// <summary>
/// Schema filter to ensure IFormFile is properly handled in Swagger schemas
/// </summary>
public class FileUploadSchemaFilter : ISchemaFilter
{
    public void Apply(OpenApiSchema schema, SchemaFilterContext context)
    {
        if (context.Type == typeof(IFormFile) || 
            context.Type == typeof(IFormFile[]) ||
            (context.Type.IsGenericType && 
             context.Type.GetGenericTypeDefinition() == typeof(System.Collections.Generic.List<>) &&
             context.Type.GetGenericArguments()[0] == typeof(IFormFile)))
        {
            schema.Type = "string";
            schema.Format = "binary";
            schema.Description = "File upload";
        }
    }
}




