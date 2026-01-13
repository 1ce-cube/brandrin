using Microsoft.AspNetCore.Http;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System;
using System.Collections;

namespace brandrin.Filters;

/// <summary>
/// Operation filter to handle file uploads with [FromForm] attributes in Swagger
/// </summary>
public class FileUploadOperationFilter : IOperationFilter
{
    public void Apply(OpenApiOperation operation, OperationFilterContext context)
    {
        // Get all parameters from the method
        var parameters = context.MethodInfo.GetParameters();
        
        // Find parameters with [FromForm] attribute
        var formParameters = parameters
            .Where(p => 
            {
                var fromFormAttr = p.GetCustomAttributes(typeof(Microsoft.AspNetCore.Mvc.FromFormAttribute), false).Any();
                var consumesAttr = context.MethodInfo.GetCustomAttributes(typeof(Microsoft.AspNetCore.Mvc.ConsumesAttribute), false)
                    .Cast<Microsoft.AspNetCore.Mvc.ConsumesAttribute>()
                    .Any(c => c.ContentTypes.Contains("multipart/form-data"));
                return fromFormAttr || consumesAttr;
            })
            .ToList();

        if (!formParameters.Any())
            return;

        // Check if any of the form parameters are IFormFile
        var hasFileParameter = formParameters.Any(p => 
            typeof(IFormFile).IsAssignableFrom(p.ParameterType) ||
            (p.ParameterType.IsArray && p.ParameterType.GetElementType() != null && typeof(IFormFile).IsAssignableFrom(p.ParameterType.GetElementType()!)) ||
            (p.ParameterType.IsGenericType && 
             (p.ParameterType.GetGenericTypeDefinition() == typeof(List<>) || 
              p.ParameterType.GetGenericTypeDefinition() == typeof(IEnumerable<>)) &&
             p.ParameterType.GetGenericArguments().Length > 0 &&
             typeof(IFormFile).IsAssignableFrom(p.ParameterType.GetGenericArguments()[0])));

        if (!hasFileParameter)
            return;

        // Remove all FromForm parameters from the operation parameters list
        // They will be moved to the request body
        var parameterNamesToRemove = formParameters.Select(p => p.Name).ToHashSet();
        operation.Parameters = operation.Parameters
            .Where(p => !parameterNamesToRemove.Contains(p.Name))
            .ToList();

        // Create or update request body for multipart/form-data
        if (operation.RequestBody == null)
        {
            operation.RequestBody = new OpenApiRequestBody();
        }

        if (operation.RequestBody.Content == null)
        {
            operation.RequestBody.Content = new Dictionary<string, OpenApiMediaType>();
        }

        // Configure multipart/form-data content
        var multipartContent = new OpenApiMediaType
        {
            Schema = new OpenApiSchema
            {
                Type = "object",
                Properties = new Dictionary<string, OpenApiSchema>(),
                Required = new HashSet<string>()
            }
        };

        // Add all form parameters to the schema
        foreach (var param in formParameters)
        {
            OpenApiSchema schema;

            if (typeof(IFormFile).IsAssignableFrom(param.ParameterType))
            {
                schema = new OpenApiSchema
                {
                    Type = "string",
                    Format = "binary"
                };
            }
            else if (param.ParameterType.IsArray && typeof(IFormFile).IsAssignableFrom(param.ParameterType.GetElementType()))
            {
                schema = new OpenApiSchema
                {
                    Type = "array",
                    Items = new OpenApiSchema
                    {
                        Type = "string",
                        Format = "binary"
                    }
                };
            }
            else if (param.ParameterType.IsGenericType && 
                     (param.ParameterType.GetGenericTypeDefinition() == typeof(List<>) || 
                      param.ParameterType.GetGenericTypeDefinition() == typeof(IEnumerable<>)) &&
                     typeof(IFormFile).IsAssignableFrom(param.ParameterType.GetGenericArguments()[0]))
            {
                schema = new OpenApiSchema
                {
                    Type = "array",
                    Items = new OpenApiSchema
                    {
                        Type = "string",
                        Format = "binary"
                    }
                };
            }
            else
            {
                // Regular form field (string, int, etc.)
                schema = new OpenApiSchema
                {
                    Type = GetSchemaTypeForParameterType(param.ParameterType)
                };
            }

            multipartContent.Schema.Properties[param.Name!] = schema;

            // Mark as required if parameter doesn't have a default value
            if (!param.HasDefaultValue)
            {
                multipartContent.Schema.Required.Add(param.Name!);
            }
        }

        operation.RequestBody.Content["multipart/form-data"] = multipartContent;
    }

    private static string GetSchemaTypeForParameterType(Type parameterType)
    {
        // Handle nullable types
        var underlyingType = Nullable.GetUnderlyingType(parameterType) ?? parameterType;

        if (underlyingType == typeof(string))
            return "string";
        if (underlyingType == typeof(int) || underlyingType == typeof(long) || underlyingType == typeof(short))
            return "integer";
        if (underlyingType == typeof(decimal) || underlyingType == typeof(double) || underlyingType == typeof(float))
            return "number";
        if (underlyingType == typeof(bool))
            return "boolean";
        if (underlyingType == typeof(DateTime))
            return "string"; // DateTime as string in OpenAPI

        return "string"; // Default to string
    }
}

