using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServiceServiceTags")]
public class ServiceServiceTag
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [MaxLength(36)]
    [Column("ServiceId")]
    public string ServiceId { get; set; } = string.Empty;

    [MaxLength(36)]
    [Column("BaseServiceTagId")]
    public string? BaseServiceTagId { get; set; }

    [MaxLength(36)]
    [Column("ChildServiceTagId")]
    public string? ChildServiceTagId { get; set; }

    [Column("CreatedAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual Service Service { get; set; } = null!;
    public virtual BaseServiceTag? BaseServiceTag { get; set; }
    public virtual ChildServiceTag? ChildServiceTag { get; set; }
}


