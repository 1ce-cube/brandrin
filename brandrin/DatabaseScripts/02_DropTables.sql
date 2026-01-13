-- Drop all tables in reverse order of dependencies
-- Use this script to clean up the database if needed

USE brandrindb;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS ServiceAwardIndustries;
DROP TABLE IF EXISTS ServiceAwards;
DROP TABLE IF EXISTS ServiceWhyChooseFeatures;
DROP TABLE IF EXISTS ServiceWhyChoose;
DROP TABLE IF EXISTS ServicePortfolioImages;
DROP TABLE IF EXISTS ServicePortfolio;
DROP TABLE IF EXISTS ServiceAboutListItems;
DROP TABLE IF EXISTS ServiceAbout;
DROP TABLE IF EXISTS ServiceHero;
DROP TABLE IF EXISTS Services;

SET FOREIGN_KEY_CHECKS = 1;

