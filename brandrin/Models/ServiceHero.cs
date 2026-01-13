using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServiceHero")]
public class ServiceHero
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [Column("ServiceId")]
    public string ServiceId { get; set; } = string.Empty;

    [Column("Header", TypeName = "TEXT")]
    public string Header { get; set; } = string.Empty;

    [Column("Paragraph", TypeName = "TEXT")]
    public string Paragraph { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("BadgeText")]
    public string BadgeText { get; set; } = string.Empty;

    [ForeignKey("ServiceId")]
    public virtual Service Service { get; set; } = null!;
}




