using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServicePortfolioImages")]
public class ServicePortfolioImage
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [Column("ServicePortfolioId")]
    public string ServicePortfolioId { get; set; } = string.Empty;

    [Column("ImageUrl", TypeName = "LONGTEXT")]
    public string ImageUrl { get; set; } = string.Empty;

    [Column("Name", TypeName = "VARCHAR(500)")]
    public string Name { get; set; } = string.Empty;

    [Column("SortOrder")]
    public int SortOrder { get; set; }

    [ForeignKey("ServicePortfolioId")]
    public virtual ServicePortfolio ServicePortfolio { get; set; } = null!;
}



