import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useQuery } from '@tanstack/react-query';
import { fetchCashFlowStatement, fetchIncomeStatement } from '@/lib/supabaseData';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, DollarSign, Target } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const Valuation = () => {
  const [growthRate, setGrowthRate] = useState([10]);
  const [discountRate, setDiscountRate] = useState([10]);
  const [terminalGrowthRate, setTerminalGrowthRate] = useState([2.5]);
  const [ebitdaMultiple, setEbitdaMultiple] = useState([10]);
  const [salesMultiple, setSalesMultiple] = useState([4]);

  const { data: cashFlowData = [], isLoading: cashFlowLoading } = useQuery({
    queryKey: ['cash-flow'],
    queryFn: fetchCashFlowStatement
  });

  const { data: incomeData = [], isLoading: incomeLoading } = useQuery({
    queryKey: ['income-statement'],
    queryFn: fetchIncomeStatement
  });

  const isLoading = cashFlowLoading || incomeLoading;

  // Get the latest quarter's data
  const latestFCF = cashFlowData[cashFlowData.length - 1]?.free_cash_flow || 0;
  const latestIncomeStatement = incomeData[incomeData.length - 1];
  const latestRevenue = latestIncomeStatement?.revenue || 0;
  const latestOperatingIncome = latestIncomeStatement?.operating_income || 0;
  
  // Estimate EBITDA (using Operating Income as proxy if D&A not available)
  const latestEBITDA = latestOperatingIncome;

  // Calculate DCF valuation
  const calculateDCF = () => {
    const projectionYears = 5;
    let presentValue = 0;
    let projectedFCF = latestFCF;

    // Project cash flows for 5 years
    for (let year = 1; year <= projectionYears; year++) {
      projectedFCF = projectedFCF * (1 + growthRate[0] / 100);
      const discountFactor = Math.pow(1 + discountRate[0] / 100, year);
      presentValue += projectedFCF / discountFactor;
    }

    // Terminal value
    const terminalFCF = projectedFCF * (1 + terminalGrowthRate[0] / 100);
    const terminalValue = terminalFCF / (discountRate[0] / 100 - terminalGrowthRate[0] / 100);
    const discountedTerminalValue = terminalValue / Math.pow(1 + discountRate[0] / 100, projectionYears);

    const enterpriseValue = presentValue + discountedTerminalValue;

    return enterpriseValue;
  };

  const dcfValuation = calculateDCF();
  const ebitdaValuation = latestEBITDA * 4 * ebitdaMultiple[0]; // Annualize quarterly EBITDA
  const salesValuation = latestRevenue * 4 * salesMultiple[0]; // Annualize quarterly revenue

  const formatCurrency = (value: number) => {
    if (value >= 1000000000) {
      return `$${(value / 1000000000).toFixed(2)}B`;
    }
    return `$${(value / 1000000).toFixed(1)}M`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Valuation Calculator</h1>
        <p className="text-muted-foreground mt-1">DCF-based enterprise valuation model</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Valuation Results */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Valuation Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="text-center p-6 rounded-lg bg-primary/5 border-2 border-primary">
                <p className="text-sm font-medium text-muted-foreground mb-2">Enterprise Value (DCF)</p>
                <p className="text-4xl font-bold text-primary">{formatCurrency(dcfValuation)}</p>
              </div>
              <div className="text-center p-6 rounded-lg bg-muted">
                <p className="text-sm font-medium text-muted-foreground mb-2">EV/EBITDA Multiple</p>
                <p className="text-3xl font-bold text-foreground">{formatCurrency(ebitdaValuation)}</p>
                <p className="text-xs text-muted-foreground mt-1">{ebitdaMultiple[0]}x Multiple</p>
              </div>
              <div className="text-center p-6 rounded-lg bg-muted">
                <p className="text-sm font-medium text-muted-foreground mb-2">Sales Multiple</p>
                <p className="text-3xl font-bold text-foreground">{formatCurrency(salesValuation)}</p>
                <p className="text-xs text-muted-foreground mt-1">{salesMultiple[0]}x Revenue</p>
              </div>
            </div>

            <Separator className="my-6" />

            <div>
              <h4 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <Target className="h-4 w-4" />
                DCF Valuation Range (Scenarios)
              </h4>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 rounded-lg border border-success bg-success/5">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Bull Case (+20%)</p>
                  <p className="text-2xl font-bold text-success">{formatCurrency(dcfValuation * 1.2)}</p>
                </div>
                <div className="p-4 rounded-lg border border-primary bg-primary/5">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Base Case</p>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(dcfValuation)}</p>
                </div>
                <div className="p-4 rounded-lg border border-warning bg-warning/5">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Bear Case (-20%)</p>
                  <p className="text-2xl font-bold text-warning">{formatCurrency(dcfValuation * 0.8)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parameters */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Valuation Parameters</CardTitle>
            <CardDescription>Adjust assumptions to see how they impact valuation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Growth Rate</Label>
                  <span className="text-sm font-medium text-primary">{growthRate[0]}%</span>
                </div>
                <Slider
                  value={growthRate}
                  onValueChange={setGrowthRate}
                  min={0}
                  max={20}
                  step={0.5}
                  className="[&_[role=slider]]:bg-primary"
                />
                <p className="text-xs text-muted-foreground">
                  Expected annual revenue growth rate over the next 5 years (for DCF)
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Discount Rate (WACC)</Label>
                  <span className="text-sm font-medium text-primary">{discountRate[0]}%</span>
                </div>
                <Slider
                  value={discountRate}
                  onValueChange={setDiscountRate}
                  min={5}
                  max={15}
                  step={0.5}
                  className="[&_[role=slider]]:bg-primary"
                />
                <p className="text-xs text-muted-foreground">
                  Weighted Average Cost of Capital - reflects business risk (for DCF)
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Terminal Growth Rate</Label>
                  <span className="text-sm font-medium text-primary">{terminalGrowthRate[0]}%</span>
                </div>
                <Slider
                  value={terminalGrowthRate}
                  onValueChange={setTerminalGrowthRate}
                  min={0}
                  max={5}
                  step={0.1}
                  className="[&_[role=slider]]:bg-primary"
                />
                <p className="text-xs text-muted-foreground">
                  Perpetual growth rate after the projection period (for DCF)
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>EV/EBITDA Multiple</Label>
                  <span className="text-sm font-medium text-primary">{ebitdaMultiple[0]}x</span>
                </div>
                <Slider
                  value={ebitdaMultiple}
                  onValueChange={setEbitdaMultiple}
                  min={5}
                  max={20}
                  step={0.5}
                  className="[&_[role=slider]]:bg-primary"
                />
                <p className="text-xs text-muted-foreground">
                  Industry multiple for EBITDA-based valuation (typical range: 8-12x for SaaS/tech)
                </p>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Revenue Multiple</Label>
                  <span className="text-sm font-medium text-primary">{salesMultiple[0]}x</span>
                </div>
                <Slider
                  value={salesMultiple}
                  onValueChange={setSalesMultiple}
                  min={1}
                  max={10}
                  step={0.5}
                  className="[&_[role=slider]]:bg-primary"
                />
                <p className="text-xs text-muted-foreground">
                  Industry multiple for sales-based valuation (typical range: 3-6x for SaaS/tech)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Methodology */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Methodology
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="space-y-2">
              <p className="font-medium text-foreground">1. DCF (Discounted Cash Flow) Method</p>
              <p>
                The gold standard for enterprise valuation. Projects free cash flows and discounts them to present value.
              </p>
              <div className="p-3 bg-primary/5 rounded-lg border border-primary/20 mt-2">
                <p className="text-xs">
                  <strong>Formula:</strong> EV = Σ(FCF<sub>t</sub> / (1 + WACC)<sup>t</sup>) + Terminal Value / (1 + WACC)<sup>5</sup>
                </p>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <p className="font-medium text-foreground">2. EV/EBITDA Multiple Method</p>
              <p>
                Uses industry multiples applied to EBITDA. Common for mature companies with stable earnings.
              </p>
              <div className="p-3 bg-primary/5 rounded-lg border border-primary/20 mt-2">
                <p className="text-xs">
                  <strong>Formula:</strong> Enterprise Value = EBITDA × Industry Multiple
                </p>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <p className="font-medium text-foreground">3. Revenue Multiple Method</p>
              <p>
                Uses revenue multiples, especially useful for high-growth companies with negative EBITDA.
              </p>
              <div className="p-3 bg-primary/5 rounded-lg border border-primary/20 mt-2">
                <p className="text-xs">
                  <strong>Formula:</strong> Enterprise Value = Annual Revenue × Industry Multiple
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Valuation;
