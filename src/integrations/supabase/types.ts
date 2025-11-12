export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      annotations: {
        Row: {
          chart_id: string
          color: string | null
          created_at: string
          data_point: string
          id: string
          metric_name: string | null
          note: string
          period: string | null
          table_name: string | null
          tag: string
        }
        Insert: {
          chart_id: string
          color?: string | null
          created_at?: string
          data_point: string
          id?: string
          metric_name?: string | null
          note: string
          period?: string | null
          table_name?: string | null
          tag: string
        }
        Update: {
          chart_id?: string
          color?: string | null
          created_at?: string
          data_point?: string
          id?: string
          metric_name?: string | null
          note?: string
          period?: string | null
          table_name?: string | null
          tag?: string
        }
        Relationships: []
      }
      balance_sheet: {
        Row: {
          created_at: string
          current_assets: number
          current_liabilities: number
          id: string
          non_current_assets: number
          non_current_liabilities: number
          period: string
          period_date: string
          shareholders_equity: number
          total_assets: number
          total_liabilities: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_assets?: number
          current_liabilities?: number
          id?: string
          non_current_assets?: number
          non_current_liabilities?: number
          period: string
          period_date: string
          shareholders_equity?: number
          total_assets?: number
          total_liabilities?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_assets?: number
          current_liabilities?: number
          id?: string
          non_current_assets?: number
          non_current_liabilities?: number
          period?: string
          period_date?: string
          shareholders_equity?: number
          total_assets?: number
          total_liabilities?: number
          updated_at?: string
        }
        Relationships: []
      }
      cash_flow_statement: {
        Row: {
          cash_balance: number
          created_at: string
          financing_cash_flow: number
          free_cash_flow: number
          id: string
          investing_cash_flow: number
          operating_cash_flow: number
          period: string
          period_date: string
          updated_at: string
        }
        Insert: {
          cash_balance?: number
          created_at?: string
          financing_cash_flow?: number
          free_cash_flow?: number
          id?: string
          investing_cash_flow?: number
          operating_cash_flow?: number
          period: string
          period_date: string
          updated_at?: string
        }
        Update: {
          cash_balance?: number
          created_at?: string
          financing_cash_flow?: number
          free_cash_flow?: number
          id?: string
          investing_cash_flow?: number
          operating_cash_flow?: number
          period?: string
          period_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      company_profile: {
        Row: {
          created_at: string
          description: string | null
          estimated_value: number | null
          founded_date: string | null
          id: string
          industry: string
          location: string | null
          logo_url: string | null
          name: string
          revenue: number | null
          technology: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          estimated_value?: number | null
          founded_date?: string | null
          id?: string
          industry: string
          location?: string | null
          logo_url?: string | null
          name: string
          revenue?: number | null
          technology?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          estimated_value?: number | null
          founded_date?: string | null
          id?: string
          industry?: string
          location?: string | null
          logo_url?: string | null
          name?: string
          revenue?: number | null
          technology?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      competitor_news: {
        Row: {
          competitor_id: string | null
          created_at: string
          id: string
          published_date: string | null
          source_url: string | null
          summary: string | null
          title: string
        }
        Insert: {
          competitor_id?: string | null
          created_at?: string
          id?: string
          published_date?: string | null
          source_url?: string | null
          summary?: string | null
          title: string
        }
        Update: {
          competitor_id?: string | null
          created_at?: string
          id?: string
          published_date?: string | null
          source_url?: string | null
          summary?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitor_news_competitor_id_fkey"
            columns: ["competitor_id"]
            isOneToOne: false
            referencedRelation: "competitors"
            referencedColumns: ["id"]
          },
        ]
      }
      competitors: {
        Row: {
          category: string | null
          company_name: string
          company_type: string | null
          created_at: string
          crunchbase_url: string | null
          description: string | null
          domain: string | null
          employee_count: string | null
          estimated_value: number | null
          founded_year: string | null
          id: string
          ipo_date: string | null
          last_updated: string
          linkedin_url: string | null
          location: string | null
          logo_url: string | null
          revenue: number | null
          sale_price: number | null
          status: string
          technology: string | null
          twitter_url: string | null
        }
        Insert: {
          category?: string | null
          company_name: string
          company_type?: string | null
          created_at?: string
          crunchbase_url?: string | null
          description?: string | null
          domain?: string | null
          employee_count?: string | null
          estimated_value?: number | null
          founded_year?: string | null
          id?: string
          ipo_date?: string | null
          last_updated?: string
          linkedin_url?: string | null
          location?: string | null
          logo_url?: string | null
          revenue?: number | null
          sale_price?: number | null
          status: string
          technology?: string | null
          twitter_url?: string | null
        }
        Update: {
          category?: string | null
          company_name?: string
          company_type?: string | null
          created_at?: string
          crunchbase_url?: string | null
          description?: string | null
          domain?: string | null
          employee_count?: string | null
          estimated_value?: number | null
          founded_year?: string | null
          id?: string
          ipo_date?: string | null
          last_updated?: string
          linkedin_url?: string | null
          location?: string | null
          logo_url?: string | null
          revenue?: number | null
          sale_price?: number | null
          status?: string
          technology?: string | null
          twitter_url?: string | null
        }
        Relationships: []
      }
      income_statement: {
        Row: {
          cogs: number
          created_at: string
          gross_profit: number
          id: string
          net_income: number
          operating_expenses: number
          operating_income: number
          period: string
          period_date: string
          revenue: number
          updated_at: string
        }
        Insert: {
          cogs?: number
          created_at?: string
          gross_profit?: number
          id?: string
          net_income?: number
          operating_expenses?: number
          operating_income?: number
          period: string
          period_date: string
          revenue?: number
          updated_at?: string
        }
        Update: {
          cogs?: number
          created_at?: string
          gross_profit?: number
          id?: string
          net_income?: number
          operating_expenses?: number
          operating_income?: number
          period?: string
          period_date?: string
          revenue?: number
          updated_at?: string
        }
        Relationships: []
      }
      industry_benchmarks: {
        Row: {
          company_value: number | null
          created_at: string
          id: string
          industry: string
          industry_avg: number | null
          industry_p25: number | null
          industry_p50: number | null
          industry_p75: number | null
          metric_name: string
          source: string | null
          source_date: string | null
          unit: string | null
          updated_at: string
        }
        Insert: {
          company_value?: number | null
          created_at?: string
          id?: string
          industry: string
          industry_avg?: number | null
          industry_p25?: number | null
          industry_p50?: number | null
          industry_p75?: number | null
          metric_name: string
          source?: string | null
          source_date?: string | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          company_value?: number | null
          created_at?: string
          id?: string
          industry?: string
          industry_avg?: number | null
          industry_p25?: number | null
          industry_p50?: number | null
          industry_p75?: number | null
          metric_name?: string
          source?: string | null
          source_date?: string | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      kpis: {
        Row: {
          category: string
          created_at: string
          id: string
          name: string
          period: string
          period_date: string
          previous_value: number | null
          target: number | null
          trend: string | null
          unit: string | null
          updated_at: string
          value: number
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          name: string
          period: string
          period_date: string
          previous_value?: number | null
          target?: number | null
          trend?: string | null
          unit?: string | null
          updated_at?: string
          value?: number
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          name?: string
          period?: string
          period_date?: string
          previous_value?: number | null
          target?: number | null
          trend?: string | null
          unit?: string | null
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      segments: {
        Row: {
          created_at: string
          growth: number
          id: string
          margin: number
          name: string
          period: string
          period_date: string
          revenue: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          growth?: number
          id?: string
          margin?: number
          name: string
          period: string
          period_date: string
          revenue?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          growth?: number
          id?: string
          margin?: number
          name?: string
          period?: string
          period_date?: string
          revenue?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
