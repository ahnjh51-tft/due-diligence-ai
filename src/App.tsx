import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import DataManagement from "./pages/DataManagement";
import Settings from "./pages/Settings";
import Valuation from "./pages/Valuation";
import Financials from "./pages/Financials";
import KPIs from "./pages/KPIs";
import Segments from "./pages/Segments";
import QAAssistant from "./pages/QAAssistant";
import AuditorQuestions from "./pages/AuditorQuestions";
import AIAdvisor from "./pages/AIAdvisor";
import RiskAssessment from "./pages/RiskAssessment";
import DataExport from "./pages/DataExport";
import CompetitorIntelligence from "./pages/CompetitorIntelligence";
import CompetitorDetail from "./pages/CompetitorDetail";
import CompanyComparison from "./pages/CompanyComparison";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/data-management" element={<DataManagement />} />
            <Route path="/valuation" element={<Valuation />} />
            <Route path="/financials" element={<Financials />} />
            <Route path="/kpis" element={<KPIs />} />
            <Route path="/segments" element={<Segments />} />
            <Route path="/qa-assistant" element={<QAAssistant />} />
            <Route path="/auditor-questions" element={<AuditorQuestions />} />
            <Route path="/ai-advisor" element={<AIAdvisor />} />
            <Route path="/risk-assessment" element={<RiskAssessment />} />
            <Route path="/data-export" element={<DataExport />} />
            <Route path="/competitor-intelligence" element={<CompetitorIntelligence />} />
            <Route path="/competitor-intelligence/compare" element={<CompanyComparison />} />
            <Route path="/competitor-intelligence/:id" element={<CompetitorDetail />} />
            <Route path="/settings" element={<Settings />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
