-- Add new columns to competitors table for Crustdata API data
ALTER TABLE public.competitors
ADD COLUMN employee_count text,
ADD COLUMN founded_year text,
ADD COLUMN company_type text,
ADD COLUMN linkedin_url text,
ADD COLUMN crunchbase_url text,
ADD COLUMN twitter_url text,
ADD COLUMN ipo_date text;

-- Add comment explaining the columns
COMMENT ON COLUMN public.competitors.employee_count IS 'Employee count range from Crustdata (e.g., "51-200", "1001-5000")';
COMMENT ON COLUMN public.competitors.founded_year IS 'Company founding date from Crustdata';
COMMENT ON COLUMN public.competitors.company_type IS 'Company type from Crustdata (e.g., "Privately Held", "Public Company")';
COMMENT ON COLUMN public.competitors.linkedin_url IS 'LinkedIn profile URL from Crustdata';
COMMENT ON COLUMN public.competitors.crunchbase_url IS 'Crunchbase profile URL from Crustdata';
COMMENT ON COLUMN public.competitors.twitter_url IS 'Twitter/X profile URL from Crustdata';
COMMENT ON COLUMN public.competitors.ipo_date IS 'IPO date if company went public';