import { supabase } from "@/integrations/supabase/client";

// Company Profile
export const fetchCompanyProfile = async () => {
  const { data, error } = await supabase
    .from('company_profile')
    .select('*')
    .single();
  
  if (error) throw error;
  return data;
};

export const updateCompanyProfile = async ({ id, updates }: { id: string; updates: any }) => {
  const { data, error } = await supabase
    .from('company_profile')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// Balance Sheet
export const fetchBalanceSheet = async () => {
  const { data, error } = await supabase
    .from('balance_sheet')
    .select('*')
    .order('period_date', { ascending: true });
  
  if (error) throw error;
  return data || [];
};

export const updateBalanceSheetItem = async (id: string, updates: any) => {
  const { error } = await supabase
    .from('balance_sheet')
    .update(updates)
    .eq('id', id);
  
  if (error) throw error;
};

// Income Statement
export const fetchIncomeStatement = async () => {
  const { data, error } = await supabase
    .from('income_statement')
    .select('*')
    .order('period_date', { ascending: true });
  
  if (error) throw error;
  return data || [];
};

export const updateIncomeStatementItem = async (id: string, updates: any) => {
  const { error } = await supabase
    .from('income_statement')
    .update(updates)
    .eq('id', id);
  
  if (error) throw error;
};

// Cash Flow Statement
export const fetchCashFlowStatement = async () => {
  const { data, error } = await supabase
    .from('cash_flow_statement')
    .select('*')
    .order('period_date', { ascending: true });
  
  if (error) throw error;
  return data || [];
};

export const updateCashFlowItem = async (id: string, updates: any) => {
  const { error } = await supabase
    .from('cash_flow_statement')
    .update(updates)
    .eq('id', id);
  
  if (error) throw error;
};

// KPIs
export const fetchKPIs = async () => {
  const { data, error } = await supabase
    .from('kpis')
    .select('*')
    .order('period_date', { ascending: true });
  
  if (error) throw error;
  return data || [];
};

export const fetchKPITimeSeries = async (kpiName: string) => {
  const { data, error } = await supabase
    .from('kpis')
    .select('*')
    .eq('name', kpiName)
    .order('period_date', { ascending: true });
  
  if (error) throw error;
  return data || [];
};

export const updateKPI = async (id: string, updates: any) => {
  const { error } = await supabase
    .from('kpis')
    .update(updates)
    .eq('id', id);
  
  if (error) throw error;
};

export const insertKPI = async (kpi: any) => {
  const { error } = await supabase
    .from('kpis')
    .insert(kpi);
  
  if (error) throw error;
};

// Single insert functions for adding individual rows
export const insertBalanceSheet = async (data: any) => {
  const { error } = await supabase
    .from('balance_sheet')
    .insert([data]);
  
  if (error) throw error;
};

export const insertIncomeStatement = async (data: any) => {
  const { error } = await supabase
    .from('income_statement')
    .insert([data]);
  
  if (error) throw error;
};

export const insertCashFlow = async (data: any) => {
  const { error } = await supabase
    .from('cash_flow_statement')
    .insert([data]);
  
  if (error) throw error;
};

export const insertSegment = async (data: any) => {
  const { error } = await supabase
    .from('segments')
    .insert([data]);
  
  if (error) throw error;
};

// Segments
export const fetchSegments = async () => {
  const { data, error } = await supabase
    .from('segments')
    .select('*')
    .order('period_date', { ascending: true });
  
  if (error) throw error;
  return data || [];
};

export const updateCompetitorData = async (competitorId: string, companyName: string, companyDomain: string) => {
  console.log('Updating competitor data for:', companyName);
  
  const { data: functionData, error: functionError } = await supabase.functions.invoke('fetch-competitor-data', {
    body: { companyName, companyDomain }
  });

  if (functionError) throw functionError;

  const { data, error } = await supabase
    .from('competitors')
    .update({
      company_name: functionData.company_name,
      category: functionData.category,
      status: functionData.status,
      sale_price: functionData.sale_price,
      estimated_value: functionData.estimated_value,
      revenue: functionData.revenue,
      location: functionData.location,
      description: functionData.description,
      technology: functionData.technology,
      domain: companyDomain,
      last_updated: new Date().toISOString(),
    })
    .eq('id', competitorId)
    .select()
    .single();

  if (error) throw error;

  // Update news if available
  if (functionData.news && functionData.news.length > 0) {
    for (const newsItem of functionData.news) {
      await supabase.from('competitor_news').insert({
        competitor_id: competitorId,
        title: newsItem.title,
        summary: newsItem.summary,
        published_date: newsItem.published_date,
        source_url: newsItem.source_url,
      });
    }
  }

  return data;
};

export const fetchIndustryBenchmarks = async (industry: string) => {
  console.log('Fetching benchmarks for industry:', industry);
  
  const { data: functionData, error: functionError } = await supabase.functions.invoke('fetch-industry-benchmarks', {
    body: { industry }
  });

  if (functionError) throw functionError;

  return functionData;
};

export const updateSegment = async (id: string, updates: any) => {
  const { error } = await supabase
    .from('segments')
    .update(updates)
    .eq('id', id);
  
  if (error) throw error;
};

// Annotations
export const fetchAnnotations = async () => {
  const { data, error } = await supabase
    .from('annotations')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
};

export const fetchAnnotationsForChart = async (chartId: string) => {
  const { data, error } = await supabase
    .from('annotations')
    .select('*')
    .eq('chart_id', chartId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
};

// Fetch annotations for time-series (by table and period)
export const fetchAnnotationsForPeriod = async (tableName: string, period?: string, metricName?: string) => {
  let query = supabase
    .from('annotations')
    .select('*')
    .eq('table_name', tableName);
  
  if (period) {
    query = query.eq('period', period);
  }
  
  if (metricName) {
    query = query.eq('metric_name', metricName);
  }
  
  const { data, error } = await query.order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
};

export const insertAnnotation = async (annotation: any) => {
  // Ensure table_name is set from chart_id if not provided
  const annotationData = {
    ...annotation,
    table_name: annotation.table_name || annotation.chart_id || annotation.chartId,
  };
  
  const { data, error } = await supabase
    .from('annotations')
    .insert([annotationData])
    .select()
    .single();
  
  if (error) throw error;
};

export const updateAnnotation = async (id: string, updates: any) => {
  const { error } = await supabase
    .from('annotations')
    .update(updates)
    .eq('id', id);
  
  if (error) throw error;
};

export const deleteAnnotation = async (id: string) => {
  const { error } = await supabase
    .from('annotations')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
};

// Insert functions
export const insertBalanceSheetData = async (data: any[]) => {
  const { error } = await supabase
    .from('balance_sheet')
    .insert(data);
  
  if (error) throw error;
};

export const insertIncomeStatementData = async (data: any[]) => {
  const { error } = await supabase
    .from('income_statement')
    .insert(data);
  
  if (error) throw error;
};

export const insertCashFlowData = async (data: any[]) => {
  const { error } = await supabase
    .from('cash_flow_statement')
    .insert(data);
  
  if (error) throw error;
};

export const insertKPIData = async (data: any[]) => {
  const { error } = await supabase
    .from('kpis')
    .insert(data);
  
  if (error) throw error;
};

export const insertSegmentData = async (data: any[]) => {
  const { error } = await supabase
    .from('segments')
    .insert(data);
  
  if (error) throw error;
};

// Delete all functions
export const deleteAllBalanceSheet = async () => {
  const { data, error } = await supabase
    .from('balance_sheet')
    .select('id');
  
  if (error) throw error;
  if (!data || data.length === 0) return;
  
  const { error: deleteError } = await supabase
    .from('balance_sheet')
    .delete()
    .in('id', data.map(row => row.id));
  
  if (deleteError) throw deleteError;
};

export const deleteAllIncomeStatement = async () => {
  const { data, error } = await supabase
    .from('income_statement')
    .select('id');
  
  if (error) throw error;
  if (!data || data.length === 0) return;
  
  const { error: deleteError } = await supabase
    .from('income_statement')
    .delete()
    .in('id', data.map(row => row.id));
  
  if (deleteError) throw deleteError;
};

export const deleteAllCashFlow = async () => {
  const { data, error } = await supabase
    .from('cash_flow_statement')
    .select('id');
  
  if (error) throw error;
  if (!data || data.length === 0) return;
  
  const { error: deleteError } = await supabase
    .from('cash_flow_statement')
    .delete()
    .in('id', data.map(row => row.id));
  
  if (deleteError) throw deleteError;
};

export const deleteAllKPIs = async () => {
  const { data, error } = await supabase
    .from('kpis')
    .select('id');
  
  if (error) throw error;
  if (!data || data.length === 0) return;
  
  const { error: deleteError } = await supabase
    .from('kpis')
    .delete()
    .in('id', data.map(row => row.id));
  
  if (deleteError) throw deleteError;
};

export const deleteAllSegments = async () => {
  const { data, error } = await supabase
    .from('segments')
    .select('id');
  
  if (error) throw error;
  if (!data || data.length === 0) return;
  
  const { error: deleteError } = await supabase
    .from('segments')
    .delete()
    .in('id', data.map(row => row.id));
  
  if (deleteError) throw deleteError;
};

export const deleteAllAnnotations = async () => {
  const { data, error } = await supabase
    .from('annotations')
    .select('id');
  
  if (error) throw error;
  if (!data || data.length === 0) return;
  
  const { error: deleteError } = await supabase
    .from('annotations')
    .delete()
    .in('id', data.map(row => row.id));
  
  if (deleteError) throw deleteError;
};

// Competitors
export const fetchCompetitors = async () => {
  const { data, error } = await supabase
    .from('competitors')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
};

export const fetchCompetitorById = async (id: string) => {
  const { data, error } = await supabase
    .from('competitors')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data;
};

export const fetchCompetitorNews = async (competitorId: string) => {
  const { data, error } = await supabase
    .from('competitor_news')
    .select('*')
    .eq('competitor_id', competitorId)
    .order('published_date', { ascending: false });
  
  if (error) throw error;
  return data || [];
};

export const refreshCompetitorData = async (competitorId: string) => {
  // First, get the competitor to get their domain
  const { data: competitor, error: fetchError } = await supabase
    .from('competitors')
    .select('company_name, domain')
    .eq('id', competitorId)
    .single();
  
  if (fetchError) throw fetchError;
  if (!competitor.domain) throw new Error('Competitor domain not found');
  
  const { data, error } = await supabase.functions.invoke('fetch-competitor-data', {
    body: { companyName: competitor.company_name, companyDomain: competitor.domain }
  });
  
  if (error) throw error;
  
  // Update the competitor record with all Crustdata fields
  const { error: updateError } = await supabase
    .from('competitors')
    .update({
      company_name: data.company_name,
      category: data.category,
      status: data.status,
      sale_price: data.sale_price,
      estimated_value: data.estimated_value,
      revenue: data.revenue,
      location: data.location,
      description: data.description,
      technology: data.technology,
      employee_count: data.employee_count,
      founded_year: data.founded_year,
      company_type: data.company_type,
      linkedin_url: data.linkedin_url,
      crunchbase_url: data.crunchbase_url,
      twitter_url: data.twitter_url,
      ipo_date: data.ipo_date,
      last_updated: new Date().toISOString(),
    })
    .eq('id', competitorId);
  
  if (updateError) throw updateError;
  
  return data;
};
