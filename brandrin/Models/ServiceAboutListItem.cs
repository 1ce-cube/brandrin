using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace brandrin.Models;

[Table("ServiceAboutListItems")]
public class ServiceAboutListItem
{
    [Key]
    [Column("Id")]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [Column("ServiceAboutId")]
    public string ServiceAboutId { get; set; } = string.Empty;

    [Column("ItemText", TypeName = "TEXT")]
    public string ItemText { get; set; } = string.Empty;

    [Column("SortOrder")]
    public int SortOrder { get; set; }

    [ForeignKey("ServiceAboutId")]
    public virtual ServiceAbout ServiceAbout { get; set; } = null!;
}




