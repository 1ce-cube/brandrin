using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServiceWhyChooseFeatures")]
public class ServiceWhyChooseFeature
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [Column("ServiceWhyChooseId")]
    public string ServiceWhyChooseId { get; set; } = string.Empty;

    [Column("Icon", TypeName = "LONGTEXT")]
    public string Icon { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("Title")]
    public string Title { get; set; } = string.Empty;

    [Column("Description", TypeName = "TEXT")]
    public string Description { get; set; } = string.Empty;

    [Column("SortOrder")]
    public int SortOrder { get; set; }

    [ForeignKey("ServiceWhyChooseId")]
    public virtual ServiceWhyChoose ServiceWhyChoose { get; set; } = null!;
}



