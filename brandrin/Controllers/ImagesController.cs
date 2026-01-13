using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using brandrin.Services;

namespace brandrin.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ImagesController : ControllerBase
{
    private readonly IImageService _imageService;
    private readonly ILogger<ImagesController> _logger;

    public ImagesController(IImageService imageService, ILogger<ImagesController> logger)
    {
        _imageService = imageService;
        _logger = logger;
    }

    /// <summary>
    /// Upload an image file
    /// </summary>
    [HttpPost("upload")]
    [Consumes("multipart/form-data")]
    [Authorize]
    public async Task<ActionResult<ImageUploadResponse>> UploadImage(
        [FromForm] IFormFile file,
        [FromForm] string category = "general",
        [FromForm] string? serviceId = null)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "No file uploaded." });
        }

        if (!_imageService.IsValidImageFile(file))
        {
            return BadRequest(new { message = "Invalid image file. Allowed types: jpg, jpeg, png, gif, webp, svg. Max size: 10MB." });
        }

        try
        {
            var imagePath = await _imageService.UploadImageAsync(file, category, serviceId);
            var imageUrl = await _imageService.GetImageUrlAsync(imagePath);

            return Ok(new ImageUploadResponse
            {
                Path = imagePath,
                Url = imageUrl,
                Message = "Image uploaded successfully."
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading image");
            return StatusCode(500, new { message = "An error occurred while uploading the image." });
        }
    }

    /// <summary>
    /// Upload multiple images
    /// </summary>
    [HttpPost("upload-multiple")]
    [Consumes("multipart/form-data")]
    [Authorize]
    public async Task<ActionResult<MultipleImageUploadResponse>> UploadMultipleImages(
        [FromForm] List<IFormFile> files,
        [FromForm] string category = "general",
        [FromForm] string? serviceId = null)
    {
        if (files == null || files.Count == 0)
        {
            return BadRequest(new { message = "No files uploaded." });
        }

        var uploadedImages = new List<ImageUploadResponse>();
        var errors = new List<string>();

        foreach (var file in files)
        {
            if (file == null || file.Length == 0)
            {
                errors.Add($"File {file?.FileName ?? "unknown"} is empty.");
                continue;
            }

            if (!_imageService.IsValidImageFile(file))
            {
                errors.Add($"File {file.FileName} is invalid. Allowed types: jpg, jpeg, png, gif, webp, svg. Max size: 10MB.");
                continue;
            }

            try
            {
                var imagePath = await _imageService.UploadImageAsync(file, category, serviceId);
                var imageUrl = await _imageService.GetImageUrlAsync(imagePath);

                uploadedImages.Add(new ImageUploadResponse
                {
                    Path = imagePath,
                    Url = imageUrl,
                    Message = "Image uploaded successfully."
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error uploading image: {file.FileName}");
                errors.Add($"Error uploading {file.FileName}: {ex.Message}");
            }
        }

        return Ok(new MultipleImageUploadResponse
        {
            UploadedImages = uploadedImages,
            Errors = errors,
            TotalUploaded = uploadedImages.Count,
            TotalFailed = errors.Count
        });
    }

    /// <summary>
    /// Delete an image
    /// </summary>
    [HttpDelete("{*imagePath}")]
    [Authorize]
    public async Task<IActionResult> DeleteImage(string imagePath)
    {
        if (string.IsNullOrWhiteSpace(imagePath))
        {
            return BadRequest(new { message = "Image path is required." });
        }

        try
        {
            var deleted = await _imageService.DeleteImageAsync(imagePath);
            if (deleted)
            {
                return Ok(new { message = "Image deleted successfully." });
            }
            return NotFound(new { message = "Image not found." });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error deleting image: {imagePath}");
            return StatusCode(500, new { message = "An error occurred while deleting the image." });
        }
    }
}

public class ImageUploadResponse
{
    public string Path { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class MultipleImageUploadResponse
{
    public List<ImageUploadResponse> UploadedImages { get; set; } = new();
    public List<string> Errors { get; set; } = new();
    public int TotalUploaded { get; set; }
    public int TotalFailed { get; set; }
}

