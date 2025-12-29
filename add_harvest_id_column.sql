-- Migration script to add harvest_id column to products table
-- Run this SQL to fix the harvest-marketplace integration

USE hams_agricultural_system;

-- Add harvest_id column to products table if it doesn't exist
ALTER TABLE products
ADD COLUMN harvest_id VARCHAR(36) NULL AFTER crop_id;

-- Add foreign key constraint for harvest_id (optional, for data integrity)
-- Note: This will only work if the harvests table has the referenced IDs
-- ALTER TABLE products
-- ADD CONSTRAINT fk_product_harvest FOREIGN KEY (harvest_id) REFERENCES harvests(id) ON DELETE SET NULL;

-- Create index for faster lookups
CREATE INDEX idx_products_harvest_id ON products(harvest_id);

-- Update existing products from harvests (for products that were created from harvests)
-- This matches products with crops and harvest_date
UPDATE products p
INNER JOIN harvests h ON p.crop_id = h.crop_id
   AND p.harvest_date = h.harvest_date
   AND p.farmer_id = h.farmer_id
SET p.harvest_id = h.id
WHERE p.harvest_id IS NULL;

-- Update the response message
SELECT 'harvest_id column added successfully' as status;
