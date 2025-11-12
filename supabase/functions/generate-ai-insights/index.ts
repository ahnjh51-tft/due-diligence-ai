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
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all financial data
    const [
      { data: companyProfile },
      { data: incomeStatements },
      { data: balanceSheets },
      { data: cashFlows },
      { data: segments },
      { data: kpis }
    ] = await Promise.all([
      supabase.from('company_profile').select('*').single(),
      supabase.from('income_statement').select('*').order('period_date', { ascending: false }).limit(4),
      supabase.from('balance_sheet').select('*').order('period_date', { ascending: false }).limit(4),
      supabase.from('cash_flow_statement').select('*').order('period_date', { ascending: false }).limit(4),
      supabase.from('segments').select('*').order('period_date', { ascending: false }),
      supabase.from('kpis').select('*').order('period_date', { ascending: false }).limit(10)
    ]);

    console.log('Fetched financial data for AI analysis');

    // Build context from actual data
    const context = {
      company: companyProfile,
      financials: {
        income: incomeStatements,
        balance: balanceSheets,
        cashFlow: cashFlows
      },
      segments: segments,
      kpis: kpis
    };

    const prompt = `You are a senior financial advisor and business strategist analyzing a company's financial performance. 

Based on the following REAL financial data, provide a comprehensive business advisory report:

${JSON.stringify(context, null, 2)}

Provide your analysis in the following JSON format:

{
  "overallScore": <number 0-100>,
  "grade": "<A+, A, A-, B+, B, B-, C+, C, etc.>",
  "summary": "<2-3 sentence executive summary>",
  "strengths": [
    {
      "title": "<strength title>",
      "score": <number 0-100>,
      "description": "<detailed description with specific metrics from the data>"
    }
  ],
  "risks": [
    {
      "title": "<risk title>",
      "severity": "<high|medium|low>",
      "description": "<detailed description with specific numbers>",
      "mitigation": "<actionable mitigation strategy>"
    }
  ],
  "recommendations": [
    {
      "priority": "<High|Medium|Low>",
      "category": "<Growth|Financial|Operations|Product>",
      "title": "<recommendation title>",
      "description": "<detailed recommendation>",
      "impact": "<expected impact statement>"
    }
  ],
  "valuationInsight": "<valuation perspective based on current metrics>"
}

IMPORTANT INSTRUCTIONS:
- Analyze the ACTUAL numbers provided in the data
- Be specific - cite exact metrics, growth rates, margins from the data
- If data is limited, note that and provide guidance on what to track
- Focus on actionable insights
- Use real business terminology
- Be honest about strengths AND weaknesses
- Provide realistic recommendations based on the company's current stage`;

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
            content: 'You are a senior financial advisor and business strategist with expertise in SaaS and technology companies. Provide data-driven, actionable insights based on real financial metrics.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to generate insights', details: errorText }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const insights = JSON.parse(data.choices[0].message.content);

    console.log('Successfully generated AI insights');

    return new Response(
      JSON.stringify(insights),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-ai-insights function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
