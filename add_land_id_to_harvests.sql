-- Migration script to add land_id column to harvests table
-- This fixes the "Unknown Crop" / "Unknown Land" display issue

USE hams_agricultural_system;

-- Add land_id column to harvests table if it doesn't exist
ALTER TABLE harvests
ADD COLUMN land_id VARCHAR(36) NULL AFTER crop_id;

-- Add foreign key constraint for land_id (optional, for data integrity)
-- Note: This will only work if the lands table exists and has the referenced IDs
-- ALTER TABLE harvests
-- ADD CONSTRAINT fk_harvest_land FOREIGN KEY (land_id) REFERENCES lands(id) ON DELETE SET NULL;

-- Create index for faster lookups
CREATE INDEX idx_harvests_land_id ON harvests(land_id);

-- Update existing harvest records by linking them to their crops' land
UPDATE harvests h
INNER JOIN crops c ON h.crop_id = c.id
SET h.land_id = c.land_id
WHERE h.land_id IS NULL;

-- Update the response message
SELECT 'land_id column added to harvests table successfully' as status;
