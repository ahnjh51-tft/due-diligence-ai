-- Create company profile table
CREATE TABLE public.company_profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  industry text NOT NULL,
  founded_date date,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create balance sheet table
CREATE TABLE public.balance_sheet (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period text NOT NULL,
  period_date date NOT NULL,
  current_assets numeric NOT NULL DEFAULT 0,
  non_current_assets numeric NOT NULL DEFAULT 0,
  total_assets numeric NOT NULL DEFAULT 0,
  current_liabilities numeric NOT NULL DEFAULT 0,
  non_current_liabilities numeric NOT NULL DEFAULT 0,
  total_liabilities numeric NOT NULL DEFAULT 0,
  shareholders_equity numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create income statement table
CREATE TABLE public.income_statement (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period text NOT NULL,
  period_date date NOT NULL,
  revenue numeric NOT NULL DEFAULT 0,
  cogs numeric NOT NULL DEFAULT 0,
  gross_profit numeric NOT NULL DEFAULT 0,
  operating_expenses numeric NOT NULL DEFAULT 0,
  operating_income numeric NOT NULL DEFAULT 0,
  net_income numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create cash flow statement table
CREATE TABLE public.cash_flow_statement (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period text NOT NULL,
  period_date date NOT NULL,
  operating_cash_flow numeric NOT NULL DEFAULT 0,
  investing_cash_flow numeric NOT NULL DEFAULT 0,
  financing_cash_flow numeric NOT NULL DEFAULT 0,
  free_cash_flow numeric NOT NULL DEFAULT 0,
  cash_balance numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create KPIs table
CREATE TABLE public.kpis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period text NOT NULL,
  period_date date NOT NULL,
  name text NOT NULL,
  value numeric NOT NULL DEFAULT 0,
  previous_value numeric,
  target numeric,
  unit text,
  category text NOT NULL,
  trend text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create segments table
CREATE TABLE public.segments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period text NOT NULL,
  period_date date NOT NULL,
  name text NOT NULL,
  revenue numeric NOT NULL DEFAULT 0,
  growth numeric NOT NULL DEFAULT 0,
  margin numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create annotations table
CREATE TABLE public.annotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chart_id text NOT NULL,
  data_point text NOT NULL,
  note text NOT NULL,
  tag text NOT NULL,
  color text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create competitors table
CREATE TABLE public.competitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  logo_url text,
  category text,
  status text NOT NULL,
  sale_price numeric,
  estimated_value numeric,
  revenue numeric,
  location text,
  description text,
  technology text,
  last_updated timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create competitor news table
CREATE TABLE public.competitor_news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competitor_id uuid REFERENCES public.competitors(id) ON DELETE CASCADE,
  title text NOT NULL,
  summary text,
  source_url text,
  published_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.balance_sheet ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.income_statement ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_flow_statement ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.annotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitor_news ENABLE ROW LEVEL SECURITY;

-- Create public read policies for demo purposes
CREATE POLICY "Allow public read access to company_profile"
  ON public.company_profile FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to balance_sheet"
  ON public.balance_sheet FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to income_statement"
  ON public.income_statement FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to cash_flow_statement"
  ON public.cash_flow_statement FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to kpis"
  ON public.kpis FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to segments"
  ON public.segments FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to annotations"
  ON public.annotations FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to competitors"
  ON public.competitors FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to competitor_news"
  ON public.competitor_news FOR SELECT
  USING (true);

-- Create public write policies for demo purposes
CREATE POLICY "Allow public insert to company_profile"
  ON public.company_profile FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to company_profile"
  ON public.company_profile FOR UPDATE
  USING (true);

CREATE POLICY "Allow public insert to balance_sheet"
  ON public.balance_sheet FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to balance_sheet"
  ON public.balance_sheet FOR UPDATE
  USING (true);

CREATE POLICY "Allow public insert to income_statement"
  ON public.income_statement FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to income_statement"
  ON public.income_statement FOR UPDATE
  USING (true);

CREATE POLICY "Allow public insert to cash_flow_statement"
  ON public.cash_flow_statement FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to cash_flow_statement"
  ON public.cash_flow_statement FOR UPDATE
  USING (true);

CREATE POLICY "Allow public insert to kpis"
  ON public.kpis FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to kpis"
  ON public.kpis FOR UPDATE
  USING (true);

CREATE POLICY "Allow public insert to segments"
  ON public.segments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to segments"
  ON public.segments FOR UPDATE
  USING (true);

CREATE POLICY "Allow public insert to annotations"
  ON public.annotations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to annotations"
  ON public.annotations FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete to annotations"
  ON public.annotations FOR DELETE
  USING (true);

CREATE POLICY "Allow public insert to competitors"
  ON public.competitors FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to competitors"
  ON public.competitors FOR UPDATE
  USING (true);

CREATE POLICY "Allow public insert to competitor_news"
  ON public.competitor_news FOR INSERT
  WITH CHECK (true);

-- Seed company profile
INSERT INTO public.company_profile (name, industry, founded_date, description)
VALUES (
  'DataNova AI',
  'Data Science & AI/ML Consulting',
  '2020-01-15',
  'Leading AI/ML consulting firm specializing in enterprise machine learning solutions, predictive analytics platforms, and custom AI implementations.'
);

-- Seed balance sheet data (8 quarters)
INSERT INTO public.balance_sheet (period, period_date, current_assets, non_current_assets, total_assets, current_liabilities, non_current_liabilities, total_liabilities, shareholders_equity)
VALUES
  ('2023 Q1', '2023-03-31', 3200000, 1800000, 5000000, 1200000, 800000, 2000000, 3000000),
  ('2023 Q2', '2023-06-30', 3800000, 1900000, 5700000, 1300000, 850000, 2150000, 3550000),
  ('2023 Q3', '2023-09-30', 4200000, 2000000, 6200000, 1400000, 900000, 2300000, 3900000),
  ('2023 Q4', '2023-12-31', 4800000, 2200000, 7000000, 1500000, 1000000, 2500000, 4500000),
  ('2024 Q1', '2024-03-31', 5400000, 2400000, 7800000, 1600000, 1100000, 2700000, 5100000),
  ('2024 Q2', '2024-06-30', 6000000, 2600000, 8600000, 1700000, 1200000, 2900000, 5700000),
  ('2024 Q3', '2024-09-30', 6600000, 2800000, 9400000, 1800000, 1300000, 3100000, 6300000),
  ('2024 Q4', '2024-12-31', 7200000, 3000000, 10200000, 1900000, 1400000, 3300000, 6900000);

-- Seed income statement data (8 quarters)
INSERT INTO public.income_statement (period, period_date, revenue, cogs, gross_profit, operating_expenses, operating_income, net_income)
VALUES
  ('2023 Q1', '2023-03-31', 1200000, 300000, 900000, 720000, 180000, 150000),
  ('2023 Q2', '2023-06-30', 1400000, 350000, 1050000, 800000, 250000, 200000),
  ('2023 Q3', '2023-09-30', 1600000, 400000, 1200000, 880000, 320000, 260000),
  ('2023 Q4', '2023-12-31', 1800000, 450000, 1350000, 960000, 390000, 320000),
  ('2024 Q1', '2024-03-31', 2100000, 525000, 1575000, 1100000, 475000, 400000),
  ('2024 Q2', '2024-06-30', 2500000, 625000, 1875000, 1280000, 595000, 500000),
  ('2024 Q3', '2024-09-30', 2900000, 725000, 2175000, 1450000, 725000, 600000),
  ('2024 Q4', '2024-12-31', 3500000, 875000, 2625000, 1680000, 945000, 800000);

-- Seed cash flow statement data (8 quarters)
INSERT INTO public.cash_flow_statement (period, period_date, operating_cash_flow, investing_cash_flow, financing_cash_flow, free_cash_flow, cash_balance)
VALUES
  ('2023 Q1', '2023-03-31', 180000, -50000, 100000, 130000, 2500000),
  ('2023 Q2', '2023-06-30', 250000, -60000, 0, 190000, 2690000),
  ('2023 Q3', '2023-09-30', 320000, -70000, 0, 250000, 2940000),
  ('2023 Q4', '2023-12-31', 400000, -80000, 500000, 320000, 3760000),
  ('2024 Q1', '2024-03-31', 480000, -90000, 0, 390000, 4150000),
  ('2024 Q2', '2024-06-30', 600000, -100000, 0, 500000, 4650000),
  ('2024 Q3', '2024-09-30', 720000, -120000, 0, 600000, 5250000),
  ('2024 Q4', '2024-12-31', 900000, -150000, 0, 750000, 6000000);

-- Seed KPIs data
INSERT INTO public.kpis (period, period_date, name, value, previous_value, target, unit, category, trend)
VALUES
  ('2023 Q1', '2023-03-31', 'Active ML Models', 28, 22, 50, 'count', 'Operations', 'up'),
  ('2023 Q2', '2023-06-30', 'Active ML Models', 32, 28, 50, 'count', 'Operations', 'up'),
  ('2023 Q3', '2023-09-30', 'Active ML Models', 38, 32, 50, 'count', 'Operations', 'up'),
  ('2023 Q4', '2023-12-31', 'Active ML Models', 42, 38, 50, 'count', 'Operations', 'up'),
  ('2024 Q1', '2024-03-31', 'Active ML Models', 45, 42, 50, 'count', 'Operations', 'up'),
  ('2024 Q2', '2024-06-30', 'Active ML Models', 48, 45, 50, 'count', 'Operations', 'up'),
  ('2024 Q3', '2024-09-30', 'Active ML Models', 52, 48, 50, 'count', 'Operations', 'up'),
  ('2024 Q4', '2024-12-31', 'Active ML Models', 58, 52, 50, 'count', 'Operations', 'up'),
  
  ('2023 Q1', '2023-03-31', 'API Calls per Month', 1200000, 950000, 2500000, 'calls', 'Performance', 'up'),
  ('2023 Q2', '2023-06-30', 'API Calls per Month', 1500000, 1200000, 2500000, 'calls', 'Performance', 'up'),
  ('2023 Q3', '2023-09-30', 'API Calls per Month', 1800000, 1500000, 2500000, 'calls', 'Performance', 'up'),
  ('2023 Q4', '2023-12-31', 'API Calls per Month', 2100000, 1800000, 2500000, 'calls', 'Performance', 'up'),
  ('2024 Q1', '2024-03-31', 'API Calls per Month', 2400000, 2100000, 2500000, 'calls', 'Performance', 'up'),
  ('2024 Q2', '2024-06-30', 'API Calls per Month', 2700000, 2400000, 2500000, 'calls', 'Performance', 'up'),
  ('2024 Q3', '2024-09-30', 'API Calls per Month', 3200000, 2700000, 2500000, 'calls', 'Performance', 'up'),
  ('2024 Q4', '2024-12-31', 'API Calls per Month', 3800000, 3200000, 2500000, 'calls', 'Performance', 'up'),

  ('2023 Q1', '2023-03-31', 'Data Processing (TB)', 85, 68, 150, 'TB', 'Infrastructure', 'up'),
  ('2023 Q2', '2023-06-30', 'Data Processing (TB)', 95, 85, 150, 'TB', 'Infrastructure', 'up'),
  ('2023 Q3', '2023-09-30', 'Data Processing (TB)', 110, 95, 150, 'TB', 'Infrastructure', 'up'),
  ('2023 Q4', '2023-12-31', 'Data Processing (TB)', 125, 110, 150, 'TB', 'Infrastructure', 'up'),
  ('2024 Q1', '2024-03-31', 'Data Processing (TB)', 140, 125, 150, 'TB', 'Infrastructure', 'up'),
  ('2024 Q2', '2024-06-30', 'Data Processing (TB)', 160, 140, 150, 'TB', 'Infrastructure', 'up'),
  ('2024 Q3', '2024-09-30', 'Data Processing (TB)', 180, 160, 150, 'TB', 'Infrastructure', 'up'),
  ('2024 Q4', '2024-12-31', 'Data Processing (TB)', 200, 180, 150, 'TB', 'Infrastructure', 'up'),

  ('2023 Q1', '2023-03-31', 'Active Clients', 18, 15, 30, 'count', 'Sales', 'up'),
  ('2023 Q2', '2023-06-30', 'Active Clients', 21, 18, 30, 'count', 'Sales', 'up'),
  ('2023 Q3', '2023-09-30', 'Active Clients', 24, 21, 30, 'count', 'Sales', 'up'),
  ('2023 Q4', '2023-12-31', 'Active Clients', 26, 24, 30, 'count', 'Sales', 'up'),
  ('2024 Q1', '2024-03-31', 'Active Clients', 28, 26, 30, 'count', 'Sales', 'up'),
  ('2024 Q2', '2024-06-30', 'Active Clients', 32, 28, 30, 'count', 'Sales', 'up'),
  ('2024 Q3', '2024-09-30', 'Active Clients', 35, 32, 30, 'count', 'Sales', 'up'),
  ('2024 Q4', '2024-12-31', 'Active Clients', 38, 35, 30, 'count', 'Sales', 'up'),

  ('2023 Q1', '2023-03-31', 'Model Accuracy', 91.5, 89.2, 95, '%', 'Quality', 'up'),
  ('2023 Q2', '2023-06-30', 'Model Accuracy', 92.1, 91.5, 95, '%', 'Quality', 'up'),
  ('2023 Q3', '2023-09-30', 'Model Accuracy', 92.8, 92.1, 95, '%', 'Quality', 'up'),
  ('2023 Q4', '2023-12-31', 'Model Accuracy', 93.2, 92.8, 95, '%', 'Quality', 'up'),
  ('2024 Q1', '2024-03-31', 'Model Accuracy', 93.6, 93.2, 95, '%', 'Quality', 'up'),
  ('2024 Q2', '2024-06-30', 'Model Accuracy', 94.0, 93.6, 95, '%', 'Quality', 'up'),
  ('2024 Q3', '2024-09-30', 'Model Accuracy', 94.5, 94.0, 95, '%', 'Quality', 'up'),
  ('2024 Q4', '2024-12-31', 'Model Accuracy', 95.2, 94.5, 95, '%', 'Quality', 'up');

-- Seed segments data
INSERT INTO public.segments (period, period_date, name, revenue, growth, margin)
VALUES
  ('2023 Q1', '2023-03-31', 'AI Consulting', 720000, 45, 58),
  ('2023 Q1', '2023-03-31', 'ML Platform SaaS', 360000, 35, 72),
  ('2023 Q1', '2023-03-31', 'Custom Solutions', 120000, 25, 45),
  
  ('2023 Q2', '2023-06-30', 'AI Consulting', 840000, 48, 59),
  ('2023 Q2', '2023-06-30', 'ML Platform SaaS', 420000, 38, 73),
  ('2023 Q2', '2023-06-30', 'Custom Solutions', 140000, 28, 46),
  
  ('2023 Q3', '2023-09-30', 'AI Consulting', 960000, 50, 60),
  ('2023 Q3', '2023-09-30', 'ML Platform SaaS', 480000, 42, 74),
  ('2023 Q3', '2023-09-30', 'Custom Solutions', 160000, 32, 48),
  
  ('2023 Q4', '2023-12-31', 'AI Consulting', 1080000, 52, 61),
  ('2023 Q4', '2023-12-31', 'ML Platform SaaS', 540000, 45, 75),
  ('2023 Q4', '2023-12-31', 'Custom Solutions', 180000, 35, 50),
  
  ('2024 Q1', '2024-03-31', 'AI Consulting', 1260000, 55, 62),
  ('2024 Q1', '2024-03-31', 'ML Platform SaaS', 630000, 48, 76),
  ('2024 Q1', '2024-03-31', 'Custom Solutions', 210000, 38, 52),
  
  ('2024 Q2', '2024-06-30', 'AI Consulting', 1500000, 58, 63),
  ('2024 Q2', '2024-06-30', 'ML Platform SaaS', 750000, 52, 77),
  ('2024 Q2', '2024-06-30', 'Custom Solutions', 250000, 42, 54),
  
  ('2024 Q3', '2024-09-30', 'AI Consulting', 1740000, 60, 64),
  ('2024 Q3', '2024-09-30', 'ML Platform SaaS', 870000, 55, 78),
  ('2024 Q3', '2024-09-30', 'Custom Solutions', 290000, 45, 56),
  
  ('2024 Q4', '2024-12-31', 'AI Consulting', 2100000, 62, 65),
  ('2024 Q4', '2024-12-31', 'ML Platform SaaS', 1050000, 58, 79),
  ('2024 Q4', '2024-12-31', 'Custom Solutions', 350000, 48, 58);

-- Seed annotations
INSERT INTO public.annotations (chart_id, data_point, note, tag, color)
VALUES
  ('revenue-chart', '2023 Q2', 'Launched ML Platform SaaS - Initial traction from early adopters', 'Milestone', 'blue'),
  ('revenue-chart', '2023 Q4', 'Series A funding round completed ($5M)', 'Event', 'green'),
  ('revenue-chart', '2024 Q2', 'Major enterprise client onboarded (Fortune 500)', 'Milestone', 'blue'),
  ('kpi-models', '2024 Q3', 'Deployed proprietary AutoML framework - 40% efficiency gain', 'Explanation', 'purple'),
  ('cash-flow', '2023 Q4', 'Series A capital injection', 'Event', 'green'),
  ('segments-chart', '2024 Q1', 'SaaS platform achieving product-market fit', 'Explanation', 'purple');

-- Seed competitor data
INSERT INTO public.competitors (company_name, logo_url, category, status, sale_price, estimated_value, revenue, location, description, technology)
VALUES
  ('Hugging Face', 'https://placehold.co/200x200/orange/white?text=HF', 'NLP & ML Platform', 'active', NULL, 4500000000, 150000000, 'New York, USA', 'Leading platform for NLP models and machine learning collaboration tools.', 'Transformers, NLP, Model Hub'),
  ('Scale AI', 'https://placehold.co/200x200/purple/white?text=Scale', 'Data Labeling & AI', 'active', NULL, 7300000000, 300000000, 'San Francisco, USA', 'AI-powered data labeling and model training platform for autonomous vehicles and enterprise.', 'Computer Vision, Data Annotation'),
  ('Weights & Biases', 'https://placehold.co/200x200/yellow/black?text=W%26B', 'MLOps Platform', 'active', NULL, 1000000000, 50000000, 'San Francisco, USA', 'Developer tools for machine learning experiment tracking and model management.', 'MLOps, Experiment Tracking'),
  ('Dataiku', 'https://placehold.co/200x200/blue/white?text=Dataiku', 'Enterprise AI Platform', 'active', NULL, 4600000000, 200000000, 'New York, USA', 'End-to-end data science and machine learning platform for enterprises.', 'AutoML, Data Science Platform'),
  ('DataRobot', 'https://placehold.co/200x200/teal/white?text=DR', 'AutoML Platform', 'active', NULL, 2700000000, 180000000, 'Boston, USA', 'Automated machine learning platform for enterprise AI deployment.', 'AutoML, Enterprise AI'),
  ('Kaggle', 'https://placehold.co/200x200/blue/white?text=K', 'Data Science Community', 'sold', 150000000, NULL, NULL, 'San Francisco, USA', 'Data science competition platform and community (acquired by Google 2017).', 'Data Science, ML Competitions'),
  ('Lattice Data', 'https://placehold.co/200x200/gray/white?text=Lattice', 'Dark Data Analytics', 'sold', 200000000, NULL, NULL, 'Menlo Park, USA', 'Dark data extraction and AI platform (acquired by Apple 2017).', 'NLP, Data Extraction'),
  ('Turi (GraphLab)', 'https://placehold.co/200x200/red/white?text=Turi', 'ML Platform', 'sold', 200000000, NULL, NULL, 'Seattle, USA', 'Machine learning platform for developers (acquired by Apple 2016).', 'ML Platform, Graph Analytics'),
  ('Clarifai', 'https://placehold.co/200x200/orange/white?text=Clarifai', 'Computer Vision AI', 'active', NULL, 500000000, 25000000, 'New York, USA', 'AI platform specializing in computer vision and image recognition.', 'Computer Vision, Image Recognition'),
  ('Cohere', 'https://placehold.co/200x200/purple/white?text=Cohere', 'LLM Platform', 'active', NULL, 2200000000, 35000000, 'Toronto, Canada', 'Enterprise language AI platform with large language models.', 'LLMs, NLP, Enterprise AI'),
  ('Snorkel AI', 'https://placehold.co/200x200/green/white?text=Snorkel', 'Data-Centric AI', 'active', NULL, 1000000000, 30000000, 'Palo Alto, USA', 'Data-centric AI platform for programmatic data labeling.', 'Weak Supervision, Data Labeling'),
  ('C3.ai', 'https://placehold.co/200x200/blue/white?text=C3', 'Enterprise AI SaaS', 'active', NULL, 1500000000, 250000000, 'Redwood City, USA', 'Enterprise AI software for predictive analytics and digital transformation.', 'Enterprise AI, Predictive Analytics'),
  ('H2O.ai', 'https://placehold.co/200x200/cyan/white?text=H2O', 'Open Source ML', 'active', NULL, 650000000, 40000000, 'Mountain View, USA', 'Open-source machine learning and AI platform for enterprises.', 'AutoML, Open Source ML');

-- Seed competitor news
INSERT INTO public.competitor_news (competitor_id, title, summary, source_url, published_date)
SELECT 
  id,
  'Series C Funding Round Announced',
  'Company announces major funding round led by top-tier VCs, plans to expand enterprise offerings.',
  'https://techcrunch.com',
  CURRENT_DATE - INTERVAL '15 days'
FROM public.competitors WHERE company_name = 'Hugging Face'
UNION ALL
SELECT 
  id,
  'New Enterprise AI Product Launch',
  'Launches new product targeting Fortune 500 companies with advanced ML capabilities.',
  'https://venturebeat.com',
  CURRENT_DATE - INTERVAL '7 days'
FROM public.competitors WHERE company_name = 'Scale AI';

-- Create indexes for better performance
CREATE INDEX idx_balance_sheet_period ON public.balance_sheet(period_date DESC);
CREATE INDEX idx_income_statement_period ON public.income_statement(period_date DESC);
CREATE INDEX idx_cash_flow_period ON public.cash_flow_statement(period_date DESC);
CREATE INDEX idx_kpis_period_name ON public.kpis(period_date DESC, name);
CREATE INDEX idx_segments_period ON public.segments(period_date DESC);
CREATE INDEX idx_competitors_status ON public.competitors(status);
CREATE INDEX idx_competitor_news_competitor ON public.competitor_news(competitor_id);