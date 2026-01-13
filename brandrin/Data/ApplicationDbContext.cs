using Microsoft.EntityFrameworkCore;
using brandrin.Models;

namespace brandrin.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Service> Services { get; set; }
    public DbSet<ServiceHero> ServiceHeroes { get; set; }
    public DbSet<ServiceAbout> ServiceAbouts { get; set; }
    public DbSet<ServiceAboutListItem> ServiceAboutListItems { get; set; }
    public DbSet<ServicePortfolio> ServicePortfolios { get; set; }
    public DbSet<ServicePortfolioImage> ServicePortfolioImages { get; set; }
    public DbSet<ServiceWhyChoose> ServiceWhyChooses { get; set; }
    public DbSet<ServiceWhyChooseFeature> ServiceWhyChooseFeatures { get; set; }
    public DbSet<ServiceAwards> ServiceAwards { get; set; }
    public DbSet<ServiceAwardIndustry> ServiceAwardIndustries { get; set; }
    public DbSet<BaseServiceTag> BaseServiceTags { get; set; }
    public DbSet<ChildServiceTag> ChildServiceTags { get; set; }
    public DbSet<ServiceServiceTag> ServiceServiceTags { get; set; }
    public DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure Service entity
        modelBuilder.Entity<Service>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");
        });

        // Configure ServiceHero - One-to-One with Service
        modelBuilder.Entity<ServiceHero>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Service)
                .WithOne(e => e.Hero)
                .HasForeignKey<ServiceHero>(e => e.ServiceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ServiceAbout - One-to-One with Service
        modelBuilder.Entity<ServiceAbout>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Service)
                .WithOne(e => e.About)
                .HasForeignKey<ServiceAbout>(e => e.ServiceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ServiceAboutListItem - One-to-Many with ServiceAbout
        modelBuilder.Entity<ServiceAboutListItem>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.ServiceAbout)
                .WithMany(e => e.ListItems)
                .HasForeignKey(e => e.ServiceAboutId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ServicePortfolio - One-to-One with Service
        modelBuilder.Entity<ServicePortfolio>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Service)
                .WithOne(e => e.Portfolio)
                .HasForeignKey<ServicePortfolio>(e => e.ServiceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ServicePortfolioImage - One-to-Many with ServicePortfolio
        modelBuilder.Entity<ServicePortfolioImage>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.ServicePortfolio)
                .WithMany(e => e.Images)
                .HasForeignKey(e => e.ServicePortfolioId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ServiceWhyChoose - One-to-One with Service
        modelBuilder.Entity<ServiceWhyChoose>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Service)
                .WithOne(e => e.WhyChoose)
                .HasForeignKey<ServiceWhyChoose>(e => e.ServiceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ServiceWhyChooseFeature - One-to-Many with ServiceWhyChoose
        modelBuilder.Entity<ServiceWhyChooseFeature>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.ServiceWhyChoose)
                .WithMany(e => e.Features)
                .HasForeignKey(e => e.ServiceWhyChooseId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ServiceAwards - One-to-One with Service
        modelBuilder.Entity<ServiceAwards>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Service)
                .WithOne(e => e.Awards)
                .HasForeignKey<ServiceAwards>(e => e.ServiceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure ServiceAwardIndustry - One-to-Many with ServiceAwards
        modelBuilder.Entity<ServiceAwardIndustry>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.ServiceAwards)
                .WithMany(e => e.Industries)
                .HasForeignKey(e => e.ServiceAwardsId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure BaseServiceTag
        modelBuilder.Entity<BaseServiceTag>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.HasIndex(e => e.Name).IsUnique();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");
        });

        // Configure ChildServiceTag - Many-to-One with BaseServiceTag
        modelBuilder.Entity<ChildServiceTag>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.BaseServiceTag)
                .WithMany(e => e.ChildTags)
                .HasForeignKey(e => e.BaseServiceTagId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasIndex(e => new { e.BaseServiceTagId, e.Name }).IsUnique();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");
        });

        // Configure ServiceServiceTag - One-to-One relationship (Service to BaseServiceTag or ChildServiceTag)
        modelBuilder.Entity<ServiceServiceTag>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Service)
                .WithOne(e => e.ServiceTag)
                .HasForeignKey<ServiceServiceTag>(e => e.ServiceId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(e => e.BaseServiceTag)
                .WithMany()
                .HasForeignKey(e => e.BaseServiceTagId)
                .OnDelete(DeleteBehavior.Cascade)
                .IsRequired(false);
            entity.HasOne(e => e.ChildServiceTag)
                .WithMany(e => e.ServiceTags)
                .HasForeignKey(e => e.ChildServiceTagId)
                .OnDelete(DeleteBehavior.Cascade)
                .IsRequired(false);
            entity.HasIndex(e => e.ServiceId).IsUnique();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
        });
    }
}

