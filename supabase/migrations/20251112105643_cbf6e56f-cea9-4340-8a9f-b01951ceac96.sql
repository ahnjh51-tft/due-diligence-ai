-- Add domain field to competitors table
ALTER TABLE public.competitors 
ADD COLUMN domain TEXT;

-- Update existing competitors with their domains
UPDATE public.competitors SET domain = 'kaggle.com' WHERE company_name = 'Kaggle';
UPDATE public.competitors SET domain = 'latticedatainc.com' WHERE company_name = 'Lattice Data';
UPDATE public.competitors SET domain = 'turi.com' WHERE company_name = 'Turi (GraphLab)';
UPDATE public.competitors SET domain = 'huggingface.co' WHERE company_name = 'Hugging Face';
UPDATE public.competitors SET domain = 'scale.com' WHERE company_name = 'Scale AI';
UPDATE public.competitors SET domain = 'wandb.ai' WHERE company_name = 'Weights & Biases';
UPDATE public.competitors SET domain = 'dataiku.com' WHERE company_name = 'Dataiku';
UPDATE public.competitors SET domain = 'datarobot.com' WHERE company_name = 'DataRobot';
UPDATE public.competitors SET domain = 'clarifai.com' WHERE company_name = 'Clarifai';
UPDATE public.competitors SET domain = 'cohere.com' WHERE company_name = 'Cohere';
UPDATE public.competitors SET domain = 'snorkel.ai' WHERE company_name = 'Snorkel AI';
UPDATE public.competitors SET domain = 'c3.ai' WHERE company_name = 'C3.ai';
UPDATE public.competitors SET domain = 'h2o.ai' WHERE company_name = 'H2O.ai';