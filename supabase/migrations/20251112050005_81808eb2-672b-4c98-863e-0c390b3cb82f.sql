-- Feature 3: Extend company_profile table for comparison feature
ALTER TABLE company_profile ADD COLUMN IF NOT EXISTS revenue numeric;
ALTER TABLE company_profile ADD COLUMN IF NOT EXISTS estimated_value numeric;
ALTER TABLE company_profile ADD COLUMN IF NOT EXISTS technology text;
ALTER TABLE company_profile ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE company_profile ADD COLUMN IF NOT EXISTS logo_url text;

-- Feature 4: Extend annotations table for time-series support
ALTER TABLE annotations ADD COLUMN IF NOT EXISTS table_name text;
ALTER TABLE annotations ADD COLUMN IF NOT EXISTS metric_name text;
ALTER TABLE annotations ADD COLUMN IF NOT EXISTS period text;

-- Update existing annotations to set table_name based on chart_id
UPDATE annotations SET table_name = chart_id WHERE table_name IS NULL;