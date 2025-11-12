-- Create the update_updated_at_column function if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create industry benchmarks table for storing real benchmark data
CREATE TABLE public.industry_benchmarks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  industry TEXT NOT NULL,
  metric_name TEXT NOT NULL,
  company_value NUMERIC,
  industry_avg NUMERIC,
  industry_p25 NUMERIC,
  industry_p50 NUMERIC,
  industry_p75 NUMERIC,
  unit TEXT,
  source TEXT,
  source_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(industry, metric_name)
);

-- Enable Row Level Security
ALTER TABLE public.industry_benchmarks ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Allow public read access to industry_benchmarks" 
ON public.industry_benchmarks 
FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert to industry_benchmarks" 
ON public.industry_benchmarks 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update to industry_benchmarks" 
ON public.industry_benchmarks 
FOR UPDATE 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_industry_benchmarks_updated_at
BEFORE UPDATE ON public.industry_benchmarks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();