using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServicePortfolio")]
public class ServicePortfolio
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [Column("ServiceId")]
    public string ServiceId { get; set; } = string.Empty;

    [ForeignKey("ServiceId")]
    public virtual Service Service { get; set; } = null!;

    public virtual ICollection<ServicePortfolioImage> Images { get; set; } = new List<ServicePortfolioImage>();
}




