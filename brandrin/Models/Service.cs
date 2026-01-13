using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("Services")]
public class Service
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [MaxLength(200)]
    [Column("Name")]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    [Column("Slug")]
    public string Slug { get; set; } = string.Empty;

    [Column("CreatedAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("UpdatedAt")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual ServiceHero Hero { get; set; } = null!;
    public virtual ServiceAbout About { get; set; } = null!;
    public virtual ServicePortfolio Portfolio { get; set; } = null!;
    public virtual ServiceWhyChoose WhyChoose { get; set; } = null!;
    public virtual ServiceAwards Awards { get; set; } = null!;
    public virtual ServiceServiceTag? ServiceTag { get; set; }
}
