import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, Shield, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

const RiskAssessment = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: assessment, isLoading, error, refetch } = useQuery({
    queryKey: ['risk-assessment'],
    queryFn: async () => {
      console.log('Fetching risk assessment...');
      const { data, error } = await supabase.functions.invoke('assess-risks');
      
      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const getRiskLevel = (level: string) => {
    switch (level.toLowerCase()) {
      case "low": return { color: "bg-success", textColor: "text-success", label: "Low Risk" };
      case "medium": return { color: "bg-warning", textColor: "text-warning", label: "Medium Risk" };
      case "high": return { color: "bg-destructive", textColor: "text-destructive", label: "High Risk" };
      case "critical": return { color: "bg-destructive", textColor: "text-destructive", label: "Critical" };
      default: return { color: "bg-muted", textColor: "text-muted-foreground", label: "Unknown" };
    }
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Risk Assessment</h1>
          <p className="text-muted-foreground mt-1">Comprehensive risk analysis across all business dimensions</p>
        </div>
        <Alert variant="destructive">
          <AlertDescription>
            Failed to generate risk assessment. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Risk Assessment</h1>
          <p className="text-muted-foreground mt-1">Generating real-time analysis...</p>
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Risk Assessment</h1>
          <p className="text-muted-foreground mt-1">Real-time risk analysis powered by OpenAI</p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Assessment
        </Button>
      </div>

      {/* Overall Risk Score */}
      <Card className="border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Overall Risk Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-5xl font-bold text-primary">{assessment?.overallScore || 0}</div>
              <p className="text-sm text-muted-foreground mt-2">Out of 100 (Higher is better)</p>
              <p className="text-sm font-medium text-success mt-1">
                Risk Level: {assessment?.riskLevel}
              </p>
              <p className="text-sm text-muted-foreground mt-2">{assessment?.summary}</p>
            </div>
            <div className="h-32 w-32 rounded-full border-8 border-primary/20 flex items-center justify-center">
              <Flame className="h-16 w-16 text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Categories */}
      {assessment?.categories && assessment.categories.length > 0 && (
        <div className="space-y-4">
          {assessment.categories.map((category: any, catIndex: number) => (
            <Card key={catIndex}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">{category.icon}</span>
                  {category.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {category.risks.map((risk: any, riskIndex: number) => {
                    const riskInfo = getRiskLevel(risk.level);
                    return (
                      <div key={riskIndex} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className={`h-12 w-12 rounded-lg ${riskInfo.color}/10 flex items-center justify-center flex-shrink-0`}>
                          <AlertTriangle className={`h-6 w-6 ${riskInfo.textColor}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-foreground">{risk.name}</h4>
                            <span className={`text-xs px-3 py-1 rounded-full font-medium ${riskInfo.color}/20 ${riskInfo.textColor}`}>
                              {riskInfo.label}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">{risk.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Risk Priority Matrix */}
      {assessment?.priorityActions && (
        <Card>
          <CardHeader>
            <CardTitle>Risk Priority Matrix</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {assessment.priorityActions.high && assessment.priorityActions.high.length > 0 && (
                <div className="p-4 bg-destructive/5 border-2 border-destructive/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-3 w-3 rounded-full bg-destructive" />
                    <h4 className="font-semibold text-destructive">High Priority - Immediate Action Required</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-5">
                    {assessment.priorityActions.high.map((action: string, index: number) => (
                      <li key={index}>{action}</li>
                    ))}
                  </ul>
                </div>
              )}

              {assessment.priorityActions.medium && assessment.priorityActions.medium.length > 0 && (
                <div className="p-4 bg-warning/5 border-2 border-warning/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-3 w-3 rounded-full bg-warning" />
                    <h4 className="font-semibold text-warning">Medium Priority - Monitor Closely</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-5">
                    {assessment.priorityActions.medium.map((action: string, index: number) => (
                      <li key={index}>{action}</li>
                    ))}
                  </ul>
                </div>
              )}

              {assessment.priorityActions.low && assessment.priorityActions.low.length > 0 && (
                <div className="p-4 bg-success/5 border-2 border-success/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-3 w-3 rounded-full bg-success" />
                    <h4 className="font-semibold text-success">Low Priority - Well Managed</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-5">
                    {assessment.priorityActions.low.map((action: string, index: number) => (
                      <li key={index}>{action}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mitigation Plan */}
      {assessment?.mitigationPlan && assessment.mitigationPlan.length > 0 && (
        <Card className="bg-primary/5 border-primary">
          <CardHeader>
            <CardTitle>Recommended Risk Mitigation Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {assessment.mitigationPlan.map((plan: any, index: number) => (
              <div key={index}>
                <h4 className="font-semibold text-foreground mb-1">
                  {index + 1}. {plan.title} 
                  <Badge variant="outline" className="ml-2">Priority: {plan.priority}</Badge>
                </h4>
                <p className="text-muted-foreground">{plan.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RiskAssessment;
