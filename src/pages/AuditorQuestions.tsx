import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, FileText, CheckCircle2, Clock, AlertCircle, XCircle } from "lucide-react";
import { storage } from "@/lib/storage";
import { askQuestion } from "@/lib/openai";
import { mockFinancials, mockKPIs, mockAuditorQuestions } from "@/lib/mockData";
import { fetchAnnotations } from "@/lib/supabaseData";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

interface AuditorQuestion {
  id: string;
  question: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  status: "answered" | "in_progress" | "unanswered";
  answer?: string;
  sources?: string[];
  confidence?: string;
  dueDate?: string;
}

const AuditorQuestions = () => {
  const [questions, setQuestions] = useState<AuditorQuestion[]>(mockAuditorQuestions);
  const [newQuestion, setNewQuestion] = useState("");
  const [newCategory, setNewCategory] = useState("Financial");
  const [newPriority, setNewPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [generatingAnswer, setGeneratingAnswer] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const { data: annotationsRaw = [] } = useQuery({
    queryKey: ['annotations'],
    queryFn: fetchAnnotations
  });

  useEffect(() => {
    const apiKey = storage.getApiKey();
    setHasApiKey(!!apiKey);
  }, []);

  const buildContext = () => {
    const financialSummary = mockFinancials.map(q => 
      `${q.period}: Revenue $${(q.revenue/1000000).toFixed(1)}M, Operating Expenses $${(q.operatingExpenses/1000000).toFixed(1)}M, Net Income $${(q.netIncome/1000000).toFixed(1)}M`
    ).join('\n');

    const kpiSummary = mockKPIs.map(k => 
      `${k.name}: ${k.unit === '$' ? '$' : ''}${k.value}${k.unit === '%' ? '%' : ''}`
    ).join('\n');

    // Format annotations grouped by table and period
    const annotationsByTable = annotationsRaw.reduce((acc: any, ann) => {
      const tableName = ann.table_name || 'general';
      if (!acc[tableName]) acc[tableName] = [];
      acc[tableName].push(ann);
      return acc;
    }, {});

    const annotationSummary = Object.entries(annotationsByTable)
      .map(([tableName, anns]: [string, any]) => {
        const formattedAnns = anns.map((ann: any) => {
          const periodInfo = ann.period ? ` - ${ann.period}` : '';
          const metricInfo = ann.metric_name ? ` - ${ann.metric_name}` : '';
          return `  [${ann.tag}]${periodInfo}${metricInfo}: ${ann.note}`;
        }).join('\n');
        return `${tableName.toUpperCase()}:\n${formattedAnns}`;
      })
      .join('\n\n');

    return `
FINANCIAL DATA:
${financialSummary}

KEY METRICS:
${kpiSummary}

ANNOTATIONS & NOTES:
${annotationSummary || 'No annotations available'}

ADDITIONAL INFO:
- Top customer: 25% of revenue (concentration risk)
- Gross margin: 75%
- Operating expenses breakdown: R&D 40%, Sales & Marketing 35%, G&A 25%
`;
  };

  const handleGenerateAnswer = async (questionId: string) => {
    if (!hasApiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your OpenAI API key in Settings",
        variant: "destructive",
      });
      return;
    }

    const question = questions.find(q => q.id === questionId);
    if (!question) return;

    setGeneratingAnswer(questionId);
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? { ...q, status: "in_progress" as const } : q
    ));

    try {
      const context = buildContext();
      const response = await askQuestion(question.question, context);

      setQuestions(prev => prev.map(q => 
        q.id === questionId 
          ? { 
              ...q, 
              status: "answered" as const,
              answer: response.answer,
              sources: response.sources,
              confidence: response.confidence
            } 
          : q
      ));

      toast({
        title: "Answer Generated",
        description: "AI has generated a response based on your financial data",
      });
    } catch (error) {
      setQuestions(prev => prev.map(q => 
        q.id === questionId ? { ...q, status: "unanswered" as const } : q
      ));

      toast({
        title: "Error",
        description: "Failed to generate answer. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingAnswer(null);
    }
  };

  const handleAddQuestion = () => {
    if (!newQuestion.trim()) return;

    const newQ: AuditorQuestion = {
      id: Date.now().toString(),
      question: newQuestion,
      category: newCategory,
      priority: newPriority,
      status: "unanswered",
    };

    setQuestions(prev => [newQ, ...prev]);
    setNewQuestion("");
    
    toast({
      title: "Question Added",
      description: "New auditor question has been added to the list",
    });
  };

  const getStatusIcon = (status: AuditorQuestion['status']) => {
    switch (status) {
      case "answered":
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case "in_progress":
        return <Loader2 className="h-4 w-4 text-primary animate-spin" />;
      case "unanswered":
        return <AlertCircle className="h-4 w-4 text-warning" />;
    }
  };

  const getPriorityColor = (priority: AuditorQuestion['priority']) => {
    switch (priority) {
      case "High":
        return "destructive";
      case "Medium":
        return "default";
      case "Low":
        return "secondary";
    }
  };

  if (!hasApiKey) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Auditor Questions</h1>
          <p className="text-muted-foreground mt-1">Manage and auto-respond to due diligence questions</p>
        </div>

        <Card className="border-warning">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center text-center space-y-4 py-8">
              <XCircle className="h-16 w-16 text-warning" />
              <div>
                <h3 className="text-lg font-semibold">API Key Required</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-md">
                  To use the Auditor Question Auto-responder, please configure your OpenAI API key in Settings.
                </p>
              </div>
              <Button onClick={() => navigate('/settings')}>
                Configure API Key in Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Auditor Questions</h1>
        <p className="text-muted-foreground mt-1">Manage and auto-respond to due diligence questions</p>
      </div>

      {/* Add New Question */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Question</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="question">Question from Auditor</Label>
            <Textarea
              id="question"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Enter the auditor's question..."
              className="min-h-[100px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={newCategory} onValueChange={setNewCategory}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Financial">Financial</SelectItem>
                  <SelectItem value="Legal">Legal</SelectItem>
                  <SelectItem value="Operations">Operations</SelectItem>
                  <SelectItem value="Technical">Technical</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={newPriority} onValueChange={(v: any) => setNewPriority(v)}>
                <SelectTrigger id="priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleAddQuestion} disabled={!newQuestion.trim()}>
            Add Question
          </Button>
        </CardContent>
      </Card>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((question) => (
          <Card key={question.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusIcon(question.status)}
                    <Badge variant={getPriorityColor(question.priority)}>{question.priority}</Badge>
                    <Badge variant="outline">{question.category}</Badge>
                  </div>
                  <CardTitle className="text-base">{question.question}</CardTitle>
                </div>
                {question.status === "unanswered" && (
                  <Button 
                    onClick={() => handleGenerateAnswer(question.id)}
                    disabled={generatingAnswer === question.id}
                  >
                    {generatingAnswer === question.id ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      'Generate Answer'
                    )}
                  </Button>
                )}
              </div>
            </CardHeader>

            {question.answer && (
              <CardContent className="space-y-3">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">{question.answer}</p>
                </div>

                {question.sources && question.sources.length > 0 && (
                  <div className="flex items-start gap-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <FileText className="h-4 w-4 text-primary mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-medium text-foreground">📎 Data Sources:</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {question.sources.join(', ')}
                      </p>
                    </div>
                  </div>
                )}

                {question.confidence && (
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      question.confidence === 'high' 
                        ? 'bg-success/10 text-success' 
                        : question.confidence === 'medium'
                        ? 'bg-warning/10 text-warning'
                        : 'bg-destructive/10 text-destructive'
                    }`}>
                      Confidence: {question.confidence}
                    </span>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline">Edit Answer</Button>
                  <Button size="sm" variant="outline">Export as PDF</Button>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AuditorQuestions;
