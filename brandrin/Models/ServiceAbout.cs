using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServiceAbout")]
public class ServiceAbout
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

    [Column("Image1", TypeName = "LONGTEXT")]
    public string Image1 { get; set; } = string.Empty;

    [Column("Image2", TypeName = "LONGTEXT")]
    public string Image2 { get; set; } = string.Empty;

    [ForeignKey("ServiceId")]
    public virtual Service Service { get; set; } = null!;

    public virtual ICollection<ServiceAboutListItem> ListItems { get; set; } = new List<ServiceAboutListItem>();
}



