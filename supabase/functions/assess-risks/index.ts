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

    console.log('Fetched financial data for risk assessment');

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

    const prompt = `You are a senior risk analyst specializing in financial and business risk assessment.

Based on the following REAL financial data, provide a comprehensive risk assessment:

${JSON.stringify(context, null, 2)}

Provide your analysis in the following JSON format:

{
  "overallScore": <number 0-100, where higher is BETTER/safer>,
  "riskLevel": "<Low|Medium|High|Critical>",
  "summary": "<brief overall risk assessment>",
  "categories": [
    {
      "name": "<category name like Financial Health, Customer Concentration, etc.>",
      "icon": "<emoji>",
      "risks": [
        {
          "name": "<risk name>",
          "level": "<low|medium|high|critical>",
          "description": "<detailed description with specific metrics from data>"
        }
      ]
    }
  ],
  "priorityActions": {
    "high": [
      "<action item with specific details>"
    ],
    "medium": [
      "<action item with specific details>"
    ],
    "low": [
      "<action item with specific details>"
    ]
  },
  "mitigationPlan": [
    {
      "priority": "<High|Medium|Low>",
      "title": "<mitigation title>",
      "description": "<detailed action plan>"
    }
  ]
}

Risk Categories to Analyze:
1. Financial Health (liquidity, profitability, cash burn, runway)
2. Customer Concentration (revenue dependency on top customers)
3. Market Position (competitive threats, market share)
4. Operational Risks (key person dependency, infrastructure)
5. Legal & Compliance (contracts, regulatory)

IMPORTANT INSTRUCTIONS:
- Base ALL assessments on the ACTUAL data provided
- Be specific - cite exact numbers and metrics
- Identify REAL risks, not theoretical ones
- If certain risks cannot be assessed due to missing data, note that
- Provide actionable mitigation strategies
- Use business terminology appropriate for the company stage`;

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
            content: 'You are a senior risk analyst with expertise in financial risk assessment, operational risk, and business continuity. Provide thorough, data-driven risk analysis.'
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
        JSON.stringify({ error: 'Failed to generate risk assessment', details: errorText }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const assessment = JSON.parse(data.choices[0].message.content);

    console.log('Successfully generated risk assessment');

    return new Response(
      JSON.stringify(assessment),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in assess-risks function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
