namespace brandrin.Models.DTOs;

public class BaseServiceTagDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public List<ChildServiceTagDto> ChildTags { get; set; } = new();
}

public class ChildServiceTagDto
{
    public string Id { get; set; } = string.Empty;
    public string BaseServiceTagId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

public class ServiceTagAssignmentDto
{
    public string ChildServiceTagId { get; set; } = string.Empty;
    public string ChildServiceTagName { get; set; } = string.Empty;
    public string BaseServiceTagId { get; set; } = string.Empty;
    public string BaseServiceTagName { get; set; } = string.Empty;
}

public class MenuServiceDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
}

public class MenuChildTagDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public List<MenuServiceDto> Services { get; set; } = new();
}

public class MenuBaseTagDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public List<MenuChildTagDto> ChildTags { get; set; } = new();
    public List<MenuServiceDto> Services { get; set; } = new(); // Services directly under base tag when no child tags
}


