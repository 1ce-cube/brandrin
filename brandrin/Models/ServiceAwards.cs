using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServiceAwards")]
public class ServiceAwards
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [Column("ServiceId")]
    public string ServiceId { get; set; } = string.Empty;

    [ForeignKey("ServiceId")]
    public virtual Service Service { get; set; } = null!;

    public virtual ICollection<ServiceAwardIndustry> Industries { get; set; } = new List<ServiceAwardIndustry>();
}




