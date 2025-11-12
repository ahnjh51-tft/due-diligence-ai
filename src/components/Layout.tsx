import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Button } from "@/components/ui/button";
import { Menu, CheckCircle2, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import logo from "@/assets/logo.png";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    const apiKey = storage.getApiKey();
    setHasApiKey(!!apiKey);
  }, []);

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="sticky top-0 z-50 w-full border-b bg-card backdrop-blur supports-[backdrop-filter]:bg-card/95">
            <div className="flex h-16 items-center px-6 gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden"
              >
                <Menu className="h-5 w-5" />
              </Button>
              
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg overflow-hidden">
                  <img src={logo} alt="DataCat" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-foreground">DataCat</h1>
                  <p className="text-xs text-muted-foreground">M&A support AI</p>
                </div>
              </div>

              <div className="ml-auto flex items-center gap-4">
                {/* Data Quality Indicator */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 border border-success/20">
                  <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                  <span className="text-xs font-medium text-success">Data: Good</span>
                </div>

                {/* AI Status */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
                  hasApiKey 
                    ? "bg-success/10 border border-success/20" 
                    : "bg-destructive/10 border border-destructive/20"
                }`}>
                  {hasApiKey ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      <span className="text-xs font-medium text-success">AI Enabled</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-destructive" />
                      <span className="text-xs font-medium text-destructive">Configure AI</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* AI Warning Banner */}
          {!hasApiKey && (
            <div className="bg-warning/10 border-b border-warning/20 px-6 py-3">
              <div className="flex items-center gap-2 text-warning">
                <XCircle className="h-4 w-4" />
                <p className="text-sm font-medium">
                  ⚠️ AI features require OpenAI API key. Configure in Settings to enable Q&A Assistant, AI Advisor, and Auto-responder.
                </p>
              </div>
            </div>
          )}

          {/* Main Content */}
          <main className="flex-1 p-6">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
