import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const crustdataApiKey = Deno.env.get('CRUSTDATA_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Valid fields from Crustdata API
const VALID_FIELDS = [
  "company_name",
  "company_id",
  "company_website_domain",
  "year_founded",
  "headquarters",
  "hq_country",
  "employee_count_range",
  "company_type",
  "acquisition_status",
  "estimated_revenue_lower_bound_usd",
  "estimated_revenue_higher_bound_usd",
  "linkedin_profile_url",
  "linkedin_company_description",
  "crunchbase_profile_url",
  "company_twitter_url",
  "ipo_date",
];

// Category mapping based on company characteristics
const inferCategory = (companyName: string, description: string, technology: string): string => {
  const text = `${companyName} ${description} ${technology}`.toLowerCase();
  
  if (text.includes('nlp') || text.includes('language') || text.includes('transformers')) {
    return 'NLP & ML Platform';
  } else if (text.includes('data labeling') || text.includes('annotation')) {
    return 'Data Labeling & AI';
  } else if (text.includes('mlops') || text.includes('experiment tracking')) {
    return 'MLOps Platform';
  } else if (text.includes('automl') || text.includes('automated machine learning')) {
    return 'AutoML Platform';
  } else if (text.includes('computer vision') || text.includes('image recognition')) {
    return 'Computer Vision AI';
  } else if (text.includes('llm') || text.includes('large language')) {
    return 'LLM Platform';
  } else if (text.includes('data science') || text.includes('competition')) {
    return 'Data Science Community';
  } else if (text.includes('enterprise ai') || text.includes('predictive analytics')) {
    return 'Enterprise AI Platform';
  }
  
  return 'AI/ML Platform';
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { companyName, companyDomain } = await req.json();

    if (!companyName || !companyDomain) {
      throw new Error('Company name and domain are required');
    }

    console.log(`Fetching data for: ${companyName} (${companyDomain})`);

    // Build Crustdata API URL
    const fieldsParam = VALID_FIELDS.join(',');
    const url = `https://api.crustdata.com/screener/company?company_domain=${companyDomain}&fields=${fieldsParam}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Token ${crustdataApiKey}`,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Company not found in Crustdata database. This may occur if the company is too old, has been acquired and removed, or the domain is incorrect.`);
      }
      throw new Error(`Crustdata API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Crustdata API response:', JSON.stringify(data).substring(0, 200));

    // Handle enriching status
    if (Array.isArray(data) && data.length > 0 && data[0].status === 'enriching') {
      throw new Error('Company data is still being enriched. Please try again in 24 hours.');
    }

    // Handle no data
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error(`Company "${companyName}" not found in Crustdata database. The domain "${companyDomain}" may be incorrect or the company may not be tracked by Crustdata.`);
    }

    const companyData = data[0];

    // Calculate estimated value using revenue multiple (10x for tech/SaaS companies)
    // Use the higher bound of the revenue range as per Crustdata API best practices
    const revenueUpper = companyData.estimated_revenue_higher_bound_usd || 0;
    const estimatedValue = revenueUpper > 0 ? Math.round(revenueUpper * 10) : null;

    // Determine if company was acquired
    const isAcquired = !!companyData.acquisition_status;
    const status = isAcquired ? 'sold' : 'active';

    // Extract technology keywords from LinkedIn description
    const description = companyData.linkedin_company_description || '';
    const techKeywords = ['AI', 'ML', 'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 
                          'AutoML', 'MLOps', 'Data Science', 'Neural Networks', 'LLM'];
    const technology = techKeywords.filter(keyword => 
      description.toLowerCase().includes(keyword.toLowerCase())
    ).join(', ') || 'AI/ML Technology';

    // Infer category
    const category = inferCategory(companyData.company_name || companyName, description, technology);

    // Build competitor data object
    const competitorData = {
      company_name: companyData.company_name || companyName,
      category,
      status,
      sale_price: null, // Crustdata doesn't provide acquisition price
      estimated_value: estimatedValue,
      revenue: revenueUpper > 0 ? Math.round(revenueUpper) : null,
      location: companyData.headquarters || 'Unknown',
      description: description.substring(0, 500) || 'No description available',
      technology,
      founded_year: companyData.year_founded || null,
      employee_count: companyData.employee_count_range || null,
      company_type: companyData.company_type || null,
      linkedin_url: companyData.linkedin_profile_url || null,
      crunchbase_url: companyData.crunchbase_profile_url || null,
      twitter_url: companyData.company_twitter_url || null,
      ipo_date: companyData.ipo_date || null,
      news: [], // Crustdata doesn't provide news, keeping empty for compatibility
    };

    console.log('Successfully fetched competitor data for:', companyName);

    return new Response(
      JSON.stringify(competitorData),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    );
  } catch (error) {
    console.error('Error in fetch-competitor-data function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
