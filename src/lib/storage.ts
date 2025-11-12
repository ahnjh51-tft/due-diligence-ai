// Simple storage wrapper using sessionStorage for demo
const STORAGE_KEYS = {
  OPENAI_API_KEY: 'dd_openai_api_key',
  FINANCIAL_DATA: 'dd_financial_data',
  KPIS: 'dd_kpis',
  SEGMENTS: 'dd_segments',
  COMPANY_PROFILE: 'dd_company_profile',
  NOTES: 'dd_notes',
  QA_HISTORY: 'dd_qa_history',
  AUDITOR_QUESTIONS: 'dd_auditor_questions',
};

export const storage = {
  // OpenAI API Key
  getApiKey: (): string | null => {
    return sessionStorage.getItem(STORAGE_KEYS.OPENAI_API_KEY);
  },
  
  setApiKey: (key: string): void => {
    sessionStorage.setItem(STORAGE_KEYS.OPENAI_API_KEY, key);
  },
  
  clearApiKey: (): void => {
    sessionStorage.removeItem(STORAGE_KEYS.OPENAI_API_KEY);
  },
  
  // Generic storage methods
  get: <T>(key: string): T | null => {
    const item = sessionStorage.getItem(key);
    if (!item) return null;
    try {
      return JSON.parse(item) as T;
    } catch {
      return null;
    }
  },
  
  set: <T>(key: string, value: T): void => {
    sessionStorage.setItem(key, JSON.stringify(value));
  },
  
  remove: (key: string): void => {
    sessionStorage.removeItem(key);
  },
  
  clear: (): void => {
    sessionStorage.clear();
  },
};

export { STORAGE_KEYS };
