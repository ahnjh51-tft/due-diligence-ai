import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, TrendingUp, AlertTriangle, Lightbulb, CheckCircle, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

const AIAdvisor = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: insights, isLoading, error, refetch } = useQuery({
    queryKey: ['ai-insights'],
    queryFn: async () => {
      console.log('Fetching AI insights...');
      const { data, error } = await supabase.functions.invoke('generate-ai-insights');
      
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

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case "high": return "destructive";
      case "medium": return "default";
      case "low": return "secondary";
      default: return "default";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High": return "destructive";
      case "Medium": return "default";
      case "Low": return "secondary";
      default: return "default";
    }
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">AI Business Advisor</h1>
          <p className="text-muted-foreground mt-1">Comprehensive analysis and strategic recommendations</p>
        </div>
        <Alert variant="destructive">
          <AlertDescription>
            Failed to generate insights. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">AI Business Advisor</h1>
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
          <h1 className="text-3xl font-bold text-foreground">AI Business Advisor</h1>
          <p className="text-muted-foreground mt-1">Real-time analysis powered by OpenAI</p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Analysis
        </Button>
      </div>

      {/* Overall Score */}
      <Card className="border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Overall Financial Health Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="text-5xl font-bold text-primary">{insights?.overallScore || 0}</div>
                <div>
                  <div className="text-3xl font-bold text-primary">{insights?.grade || 'N/A'}</div>
                  <div className="text-sm text-muted-foreground">Grade</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{insights?.summary}</p>
            </div>
            <div className="h-32 w-32 rounded-full border-8 border-primary/20 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{insights?.overallScore || 0}%</div>
                <div className="text-xs text-muted-foreground">Health Score</div>
              </div>
            </div>
          </div>
          <Progress value={insights?.overallScore || 0} className="h-2" />
        </CardContent>
      </Card>

      {/* Key Strengths */}
      {insights?.strengths && insights.strengths.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-success" />
              Key Strengths
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {insights.strengths.map((strength: any, index: number) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-success" />
                    <span className="font-semibold text-foreground">{strength.title}</span>
                  </div>
                  <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                    Score: {strength.score}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground ml-7">{strength.description}</p>
                {index < insights.strengths.length - 1 && <Separator className="mt-4" />}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Risk Factors */}
      {insights?.risks && insights.risks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              Risk Factors
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {insights.risks.map((risk: any, index: number) => (
              <div key={index} className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                      risk.severity === 'high' ? 'text-destructive' :
                      risk.severity === 'medium' ? 'text-warning' :
                      'text-muted-foreground'
                    }`} />
                    <div className="flex-1">
                      <div className="font-semibold text-foreground">{risk.title}</div>
                      <p className="text-sm text-muted-foreground mt-1">{risk.description}</p>
                      <div className="mt-2 p-2 bg-muted rounded-lg">
                        <p className="text-xs text-foreground">
                          <strong>Mitigation:</strong> {risk.mitigation}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Badge variant={getSeverityColor(risk.severity) as any}>
                    {risk.severity}
                  </Badge>
                </div>
                {index < insights.risks.length - 1 && <Separator className="mt-4" />}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {insights?.recommendations && insights.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              Strategic Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {insights.recommendations.map((rec: any, index: number) => (
              <div key={index} className="space-y-2 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={getPriorityColor(rec.priority) as any}>
                        {rec.priority} Priority
                      </Badge>
                      <Badge variant="outline">{rec.category}</Badge>
                    </div>
                    <h4 className="font-semibold text-foreground">{rec.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                    <div className="mt-2 p-2 bg-primary/5 rounded-lg border border-primary/20">
                      <p className="text-xs font-medium text-primary">
                        💡 Expected Impact: {rec.impact}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Valuation Insight */}
      {insights?.valuationInsight && (
        <Card className="bg-primary/5 border-primary">
          <CardHeader>
            <CardTitle>Valuation Perspective</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {insights.valuationInsight}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIAdvisor;
