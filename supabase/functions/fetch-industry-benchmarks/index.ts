import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { industry } = await req.json();
    
    if (!industry) {
      return new Response(
        JSON.stringify({ error: 'Industry is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Fetching benchmarks for industry:', industry);

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if we have recent cached data (less than 30 days old)
    const { data: cachedBenchmarks } = await supabase
      .from('industry_benchmarks')
      .select('*')
      .eq('industry', industry)
      .gte('updated_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    if (cachedBenchmarks && cachedBenchmarks.length > 0) {
      console.log('Returning cached benchmarks');
      return new Response(
        JSON.stringify({ benchmarks: cachedBenchmarks, cached: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch fresh data from OpenAI
    const prompt = `You are a business intelligence analyst specializing in industry benchmarks and KPIs.

Please provide detailed benchmark data for the ${industry} industry in the following JSON format:

{
  "benchmarks": [
    {
      "metric_name": "exact metric name",
      "industry_avg": number (industry average value),
      "industry_p25": number (25th percentile - bottom quartile),
      "industry_p50": number (50th percentile - median),
      "industry_p75": number (75th percentile - top quartile),
      "unit": "unit of measurement (e.g., '%', '$', 'ratio', 'days')",
      "source": "specific source of data (e.g., 'Gartner 2024', 'SaaS Capital Index Q1 2024', 'McKinsey Report 2023')",
      "source_date": "YYYY-MM-DD"
    }
  ]
}

Provide benchmarks for these key metrics:
1. Revenue Growth Rate (YoY %)
2. Gross Margin (%)
3. Operating Margin (%)
4. Net Profit Margin (%)
5. Customer Acquisition Cost (CAC)
6. Customer Lifetime Value (LTV)
7. LTV/CAC Ratio
8. Cash Conversion Cycle (days)
9. Return on Assets (ROA %)
10. Return on Equity (ROE %)

CRITICAL INSTRUCTIONS:
- Only provide data from verified public sources from 2023-2024
- If you cannot find verified data for a metric, set all values to null and source to "Data unavailable"
- Do NOT estimate or guess - real data only
- Cite specific sources with dates
- Provide percentile ranges (p25, p50, p75) to show distribution
- All monetary values should be in USD`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { 
            role: 'system', 
            content: 'You are a business intelligence analyst. Provide only verified, factual data from public sources. If data is not available, explicitly state "Data unavailable" - do not estimate or guess.' 
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.1,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch benchmarks from OpenAI', details: errorText }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);

    console.log('Successfully fetched industry benchmarks:', result);

    // Store benchmarks in database
    const benchmarksToInsert = result.benchmarks.map((b: any) => ({
      industry,
      metric_name: b.metric_name,
      industry_avg: b.industry_avg,
      industry_p25: b.industry_p25,
      industry_p50: b.industry_p50,
      industry_p75: b.industry_p75,
      unit: b.unit,
      source: b.source,
      source_date: b.source_date,
    }));

    // Upsert benchmarks (update if exists, insert if not)
    for (const benchmark of benchmarksToInsert) {
      await supabase
        .from('industry_benchmarks')
        .upsert(benchmark, {
          onConflict: 'industry,metric_name'
        });
    }

    return new Response(
      JSON.stringify({ benchmarks: benchmarksToInsert, cached: false }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in fetch-industry-benchmarks function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
