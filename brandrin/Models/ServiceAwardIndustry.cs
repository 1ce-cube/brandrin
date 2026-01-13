using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServiceAwardIndustries")]
public class ServiceAwardIndustry
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [Column("ServiceAwardsId")]
    public string ServiceAwardsId { get; set; } = string.Empty;

    [Column("Icon", TypeName = "LONGTEXT")]
    public string Icon { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("Name")]
    public string Name { get; set; } = string.Empty;

    [Column("SortOrder")]
    public int SortOrder { get; set; }

    [ForeignKey("ServiceAwardsId")]
    public virtual ServiceAwards ServiceAwards { get; set; } = null!;
}



