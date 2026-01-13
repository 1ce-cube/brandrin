using Microsoft.AspNetCore.Http;
using Swashbuckle.AspNetCore.SwaggerGen;
using System.Linq;
using System.Reflection;

namespace brandrin.Filters;

/// <summary>
/// Parameter filter to prevent Swagger from generating parameters for IFormFile with [FromForm]
/// These will be handled by the FileUploadOperationFilter instead
/// </summary>
public class FileUploadParameterFilter : IParameterFilter
{
    public void Apply(Microsoft.OpenApi.Models.OpenApiParameter parameter, ParameterFilterContext context)
    {
        var paramInfo = context.ParameterInfo;
        
        if (paramInfo == null)
            return;

        // Check if this parameter has [FromForm] and is IFormFile
        var hasFromForm = paramInfo.GetCustomAttributes(typeof(Microsoft.AspNetCore.Mvc.FromFormAttribute), false).Any();
        
        if (hasFromForm)
        {
            var isFileParam = typeof(IFormFile).IsAssignableFrom(paramInfo.ParameterType) ||
                (paramInfo.ParameterType.IsArray && paramInfo.ParameterType.GetElementType() != null && 
                 typeof(IFormFile).IsAssignableFrom(paramInfo.ParameterType.GetElementType()!)) ||
                (paramInfo.ParameterType.IsGenericType && 
                 paramInfo.ParameterType.GetGenericArguments().Length > 0 &&
                 (paramInfo.ParameterType.GetGenericTypeDefinition() == typeof(System.Collections.Generic.List<>) || 
                  paramInfo.ParameterType.GetGenericTypeDefinition() == typeof(System.Collections.Generic.IEnumerable<>)) &&
                 typeof(IFormFile).IsAssignableFrom(paramInfo.ParameterType.GetGenericArguments()[0]));
            
            if (isFileParam)
            {
                // Set the parameter schema to binary to prevent errors during parameter generation
                parameter.Schema = new Microsoft.OpenApi.Models.OpenApiSchema
                {
                    Type = "string",
                    Format = "binary"
                };
            }
        }
    }
}

