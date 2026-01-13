using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServiceWhyChoose")]
public class ServiceWhyChoose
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

    [ForeignKey("ServiceId")]
    public virtual Service Service { get; set; } = null!;

    public virtual ICollection<ServiceWhyChooseFeature> Features { get; set; } = new List<ServiceWhyChooseFeature>();
}




