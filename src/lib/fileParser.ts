import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { FinancialData, KPI, Segment } from './mockData';

export interface ParseResult {
  success: boolean;
  data?: any[];
  error?: string;
  dataType?: 'balance_sheet' | 'income_statement' | 'cash_flow' | 'kpi' | 'segment';
}

export const parseExcelFile = async (file: File): Promise<ParseResult> => {
  try {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);
    
    // Detect data type based on columns
    const dataType = detectDataType(jsonData);
    
    return {
      success: true,
      data: jsonData,
      dataType
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to parse Excel file'
    };
  }
};

export const parseCSVFile = async (file: File): Promise<ParseResult> => {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      complete: (results) => {
        const dataType = detectDataType(results.data);
        resolve({
          success: true,
          data: results.data as any[],
          dataType
        });
      },
      error: (error) => {
        resolve({
          success: false,
          error: error.message
        });
      }
    });
  });
};

const detectDataType = (data: any[]): 'balance_sheet' | 'income_statement' | 'cash_flow' | 'kpi' | 'segment' => {
  if (!data || data.length === 0) return 'income_statement';
  
  const firstRow = data[0];
  const keys = Object.keys(firstRow).map(k => k.toLowerCase());
  
  // Check for balance sheet
  if (keys.some(k => k.includes('total_assets') || k.includes('total assets')) && 
      keys.some(k => k.includes('shareholders') || k.includes('equity'))) {
    return 'balance_sheet';
  }
  
  // Check for cash flow
  if (keys.some(k => k.includes('operating_cash') || k.includes('operating cash')) && 
      keys.some(k => k.includes('free_cash') || k.includes('free cash'))) {
    return 'cash_flow';
  }
  
  // Check for income statement
  if (keys.some(k => k.includes('revenue')) && 
      keys.some(k => k.includes('cogs') || k.includes('net_income') || k.includes('net income'))) {
    return 'income_statement';
  }
  
  // Check for KPI indicators
  if (keys.some(k => k.includes('kpi') || k.includes('metric') || k.includes('target'))) {
    return 'kpi';
  }
  
  // Check for segment indicators
  if (keys.some(k => k.includes('segment') || k.includes('division'))) {
    return 'segment';
  }
  
  // Default to income statement
  return 'income_statement';
};

export const mapToFinancialData = (rawData: any[]): FinancialData[] => {
  return rawData.map((row, index) => {
    // Try to detect period from various possible column names
    const period = row.period || row.Period || row.date || row.Date || row.quarter || row.Quarter || `Period ${index + 1}`;
    
    return {
      period: String(period),
      revenue: Number(row.revenue || row.Revenue || row.sales || row.Sales || 0),
      cogs: Number(row.cogs || row.COGS || row['Cost of Goods Sold'] || 0),
      grossProfit: Number(row.grossProfit || row['Gross Profit'] || row.gross_profit || 0),
      operatingExpenses: Number(row.operatingExpenses || row['Operating Expenses'] || row.opex || row.OpEx || 0),
      operatingIncome: Number(row.operatingIncome || row['Operating Income'] || row.ebit || row.EBIT || 0),
      netIncome: Number(row.netIncome || row['Net Income'] || row.profit || row.Profit || 0),
      operatingCashFlow: Number(row.operatingCashFlow || row['Operating Cash Flow'] || row.ocf || row.OCF || 0),
      investingCashFlow: Number(row.investingCashFlow || row['Investing Cash Flow'] || 0),
      financingCashFlow: Number(row.financingCashFlow || row['Financing Cash Flow'] || 0),
      freeCashFlow: Number(row.freeCashFlow || row['Free Cash Flow'] || row.fcf || row.FCF || 0),
      cash: Number(row.cash || row.Cash || row['Cash Balance'] || 0),
      assets: Number(row.assets || row.Assets || row['Total Assets'] || 0),
      liabilities: Number(row.liabilities || row.Liabilities || row['Total Liabilities'] || 0),
      equity: Number(row.equity || row.Equity || row['Shareholders Equity'] || 0)
    };
  });
};

export const mapToKPIs = (rawData: any[]): KPI[] => {
  return rawData.map((row, index) => {
    const value = Number(row.value || row.Value || row.current || row.Current || 0);
    const previousValue = Number(row.previousValue || row['Previous Value'] || row.previous || 0);
    
    return {
      id: String(row.id || row.ID || `kpi-${index}`),
      name: String(row.name || row.Name || row.kpi || row.KPI || row.metric || row.Metric || 'Unnamed KPI'),
      value,
      previousValue,
      target: Number(row.target || row.Target || row.goal || row.Goal || 0),
      unit: String(row.unit || row.Unit || ''),
      trend: (value >= previousValue ? 'up' : 'down') as 'up' | 'down',
      category: String(row.category || row.Category || 'Other')
    };
  });
};

export const mapToSegments = (rawData: any[]): Segment[] => {
  return rawData.map(row => ({
    name: String(row.name || row.Name || row.segment || row.Segment || 'Unnamed Segment'),
    revenue: Number(row.revenue || row.Revenue || 0),
    growth: Number(row.growth || row.Growth || row.growthRate || 0),
    margin: Number(row.margin || row.Margin || row.profitMargin || 0)
  }));
};

// Map to Supabase schemas
export const mapToBalanceSheet = (rawData: any[]) => {
  return rawData.map((row, index) => {
    const period = String(row.period || row.Period || row.date || row.Date || row.quarter || row.Quarter || `Period ${index + 1}`);
    const periodDate = row.period_date || row['Period Date'] || row.date || new Date().toISOString().split('T')[0];
    
    return {
      period,
      period_date: periodDate,
      current_assets: Number(row.current_assets || row['Current Assets'] || 0),
      non_current_assets: Number(row.non_current_assets || row['Non-Current Assets'] || row['Non Current Assets'] || 0),
      total_assets: Number(row.total_assets || row['Total Assets'] || 0),
      current_liabilities: Number(row.current_liabilities || row['Current Liabilities'] || 0),
      non_current_liabilities: Number(row.non_current_liabilities || row['Non-Current Liabilities'] || row['Non Current Liabilities'] || 0),
      total_liabilities: Number(row.total_liabilities || row['Total Liabilities'] || 0),
      shareholders_equity: Number(row.shareholders_equity || row['Shareholders Equity'] || row['Shareholders\' Equity'] || 0)
    };
  });
};

export const mapToIncomeStatement = (rawData: any[]) => {
  return rawData.map((row, index) => {
    const period = String(row.period || row.Period || row.date || row.Date || row.quarter || row.Quarter || `Period ${index + 1}`);
    const periodDate = row.period_date || row['Period Date'] || row.date || new Date().toISOString().split('T')[0];
    
    return {
      period,
      period_date: periodDate,
      revenue: Number(row.revenue || row.Revenue || 0),
      cogs: Number(row.cogs || row.COGS || row['Cost of Goods Sold'] || 0),
      gross_profit: Number(row.gross_profit || row['Gross Profit'] || row.grossProfit || 0),
      operating_expenses: Number(row.operating_expenses || row['Operating Expenses'] || row.operatingExpenses || 0),
      operating_income: Number(row.operating_income || row['Operating Income'] || row.operatingIncome || 0),
      net_income: Number(row.net_income || row['Net Income'] || row.netIncome || 0)
    };
  });
};

export const mapToCashFlow = (rawData: any[]) => {
  return rawData.map((row, index) => {
    const period = String(row.period || row.Period || row.date || row.Date || row.quarter || row.Quarter || `Period ${index + 1}`);
    const periodDate = row.period_date || row['Period Date'] || row.date || new Date().toISOString().split('T')[0];
    
    return {
      period,
      period_date: periodDate,
      operating_cash_flow: Number(row.operating_cash_flow || row['Operating Cash Flow'] || row.operatingCashFlow || 0),
      investing_cash_flow: Number(row.investing_cash_flow || row['Investing Cash Flow'] || row.investingCashFlow || 0),
      financing_cash_flow: Number(row.financing_cash_flow || row['Financing Cash Flow'] || row.financingCashFlow || 0),
      free_cash_flow: Number(row.free_cash_flow || row['Free Cash Flow'] || row.freeCashFlow || 0),
      cash_balance: Number(row.cash_balance || row['Cash Balance'] || row.cash || 0)
    };
  });
};

export const mapToKPIData = (rawData: any[]) => {
  return rawData.map((row, index) => {
    const period = String(row.period || row.Period || row.date || row.Date || row.quarter || row.Quarter || `Period ${index + 1}`);
    const periodDate = row.period_date || row['Period Date'] || row.date || new Date().toISOString().split('T')[0];
    const value = Number(row.value || row.Value || row.current || 0);
    const previousValue = Number(row.previous_value || row['Previous Value'] || row.previousValue || 0);
    
    return {
      period,
      period_date: periodDate,
      name: String(row.name || row.Name || row.kpi || row.KPI || row.metric || 'Unnamed KPI'),
      value,
      previous_value: previousValue,
      target: Number(row.target || row.Target || 0),
      unit: String(row.unit || row.Unit || ''),
      category: String(row.category || row.Category || 'Other'),
      trend: value >= previousValue ? 'up' : 'down'
    };
  });
};

export const mapToSegmentData = (rawData: any[]) => {
  return rawData.map((row, index) => {
    const period = String(row.period || row.Period || row.date || row.Date || row.quarter || row.Quarter || `Period ${index + 1}`);
    const periodDate = row.period_date || row['Period Date'] || row.date || new Date().toISOString().split('T')[0];
    
    return {
      period,
      period_date: periodDate,
      name: String(row.name || row.Name || row.segment || row.Segment || 'Unnamed Segment'),
      revenue: Number(row.revenue || row.Revenue || 0),
      growth: Number(row.growth || row.Growth || 0),
      margin: Number(row.margin || row.Margin || 0)
    };
  });
};

export const exportToCSV = (data: any[], filename: string) => {
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

export const exportToExcel = (data: any[], filename: string, sheetName: string = 'Data') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, filename);
};
