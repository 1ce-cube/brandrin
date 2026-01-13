using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ChildServiceTags")]
public class ChildServiceTag
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [MaxLength(36)]
    [Column("BaseServiceTagId")]
    public string BaseServiceTagId { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    [Column("Name")]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    [Column("Slug")]
    public string Slug { get; set; } = string.Empty;

    [Column("SortOrder")]
    public int SortOrder { get; set; } = 0;

    [Column("CreatedAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("UpdatedAt")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual BaseServiceTag BaseServiceTag { get; set; } = null!;
    public virtual ICollection<ServiceServiceTag> ServiceTags { get; set; } = new List<ServiceServiceTag>();
}


