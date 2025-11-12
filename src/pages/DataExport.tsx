import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { Download, FileText, FileSpreadsheet, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DataExport = () => {
  const [selectedSections, setSelectedSections] = useState({
    dashboard: true,
    valuation: true,
    financials: true,
    kpis: true,
    segments: true,
    qa: true,
    auditor: true,
    advisor: true,
    risks: true,
    benchmarking: true,
  });

  const { toast } = useToast();

  const sections = [
    { id: "dashboard", label: "Dashboard Overview", description: "Key metrics and performance summary" },
    { id: "valuation", label: "Valuation Analysis", description: "DCF model and enterprise value calculations" },
    { id: "financials", label: "Financial Statements", description: "Income statement, cash flow, balance sheet" },
    { id: "kpis", label: "Key Performance Indicators", description: "All KPI metrics and trends" },
    { id: "segments", label: "Business Segments", description: "Segment performance and analysis" },
    { id: "qa", label: "Q&A History", description: "All questions and AI-generated answers" },
    { id: "auditor", label: "Auditor Questions", description: "Due diligence questions and responses" },
    { id: "advisor", label: "AI Advisor Report", description: "Strategic recommendations and insights" },
    { id: "risks", label: "Risk Assessment", description: "Comprehensive risk analysis" },
    { id: "benchmarking", label: "Competitive Benchmarking", description: "Industry comparison and positioning" },
  ];

  const handleToggleSection = (sectionId: string) => {
    setSelectedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId as keyof typeof selectedSections]
    }));
  };

  const handleSelectAll = () => {
    const allSelected = Object.values(selectedSections).every(v => v);
    const newState = Object.keys(selectedSections).reduce((acc, key) => ({
      ...acc,
      [key]: !allSelected
    }), {});
    setSelectedSections(newState as typeof selectedSections);
  };

  const handleExportPDF = () => {
    const selectedCount = Object.values(selectedSections).filter(v => v).length;
    toast({
      title: "Export Started",
      description: `Generating PDF with ${selectedCount} sections...`,
    });

    // Simulate export
    setTimeout(() => {
      toast({
        title: "Export Complete!",
        description: "Your data room package has been generated",
      });
    }, 2000);
  };

  const handleExportCSV = () => {
    toast({
      title: "Export Started",
      description: "Generating CSV files for all raw data...",
    });

    setTimeout(() => {
      toast({
        title: "Export Complete!",
        description: "Raw data CSV files have been generated",
      });
    }, 1500);
  };

  const handleExportCharts = () => {
    toast({
      title: "Export Started",
      description: "Exporting all charts as high-resolution images...",
    });

    setTimeout(() => {
      toast({
        title: "Export Complete!",
        description: "Chart images have been generated",
      });
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Data Room Export</h1>
        <p className="text-muted-foreground mt-1">Generate professional documentation packages for investors and auditors</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-5 w-5 text-primary" />
              Full PDF Package
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Comprehensive PDF with all selected sections, professional formatting, and cover page.
            </p>
            <Button className="w-full" onClick={handleExportPDF}>
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileSpreadsheet className="h-5 w-5 text-success" />
              Raw Data (CSV)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Export all financial data, KPIs, and metrics in machine-readable format.
            </p>
            <Button className="w-full" variant="outline" onClick={handleExportCSV}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ImageIcon className="h-5 w-5 text-chart-3" />
              Charts & Graphs
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              High-resolution images of all visualizations for presentations.
            </p>
            <Button className="w-full" variant="outline" onClick={handleExportCharts}>
              <Download className="mr-2 h-4 w-4" />
              Export Images
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Select Sections to Include</CardTitle>
            <Button variant="outline" size="sm" onClick={handleSelectAll}>
              {Object.values(selectedSections).every(v => v) ? "Deselect All" : "Select All"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {sections.map((section) => (
              <div key={section.id} className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                <Checkbox
                  id={section.id}
                  checked={selectedSections[section.id as keyof typeof selectedSections]}
                  onCheckedChange={() => handleToggleSection(section.id)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <label
                    htmlFor={section.id}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {section.label}
                  </label>
                  <p className="text-xs text-muted-foreground mt-1">{section.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-muted">
        <CardHeader>
          <CardTitle>Export Preview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-muted-foreground">Selected Sections</p>
              <p className="text-2xl font-bold text-foreground">
                {Object.values(selectedSections).filter(v => v).length} / {sections.length}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Estimated Size</p>
              <p className="text-2xl font-bold text-foreground">
                ~{Object.values(selectedSections).filter(v => v).length * 2}MB
              </p>
            </div>
          </div>

          <div className="pt-3 border-t">
            <p className="text-muted-foreground">
              <strong>Export includes:</strong> Cover page with company logo, table of contents, 
              page numbers, professional formatting, and watermark with generation date.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1">Professional Data Room Package</h3>
              <p className="text-sm text-muted-foreground">
                All exports are formatted for investor and auditor consumption. PDFs include clickable table of contents, 
                bookmarks for easy navigation, and professional design adhering to financial documentation best practices.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DataExport;
