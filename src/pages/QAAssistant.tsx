import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2, FileText, XCircle } from "lucide-react";
import { storage } from "@/lib/storage";
import { askQuestion } from "@/lib/openai";
import { mockFinancials, mockKPIs, mockSegments } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  confidence?: 'high' | 'medium' | 'low';
}

const suggestedQuestions = [
  "What are the top 3 financial risks?",
  "Why did revenue increase in Q3 2024?",
  "What is the customer concentration risk?",
  "Is the cash flow healthy?",
  "What's the company's growth trajectory?",
];

const QAAssistant = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const apiKey = storage.getApiKey();
    setHasApiKey(!!apiKey);
  }, []);

  const buildContext = () => {
    const financialSummary = mockFinancials.map(q => 
      `${q.period}: Revenue $${(q.revenue/1000000).toFixed(1)}M, Net Income $${(q.netIncome/1000000).toFixed(1)}M, Cash Flow $${(q.freeCashFlow/1000000).toFixed(1)}M`
    ).join('\n');

    const kpiSummary = mockKPIs.map(k => 
      `${k.name}: ${k.unit === '$' ? '$' : ''}${k.value}${k.unit === '%' ? '%' : ''}`
    ).join('\n');

    const segmentSummary = mockSegments.map(s =>
      `${s.name}: Revenue $${(s.revenue/1000000).toFixed(1)}M, Growth ${s.growth}%, Margin ${s.margin}%`
    ).join('\n');

    return `
FINANCIAL DATA (Quarterly):
${financialSummary}

KEY PERFORMANCE INDICATORS:
${kpiSummary}

BUSINESS SEGMENTS:
${segmentSummary}

ADDITIONAL CONTEXT:
- Company: TechCorp Inc. (B2B SaaS)
- Total ARR: $15M
- Gross Margin: 75%
- Top customer represents 25% of revenue (concentration risk)
- Current cash: $7M
- Monthly burn rate: $200K (decreasing)
- Runway: 25+ months
`;
  };

  const handleAskQuestion = async (question: string) => {
    if (!question.trim()) return;

    if (!hasApiKey) {
      toast({
        title: "API Key Required",
        description: "Please configure your OpenAI API key in Settings",
        variant: "destructive",
      });
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const context = buildContext();
      const response = await askQuestion(question, context);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        confidence: response.confidence,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get response. Please check your API key and try again.",
        variant: "destructive",
      });
      
      // Remove the user message if request failed
      setMessages(prev => prev.filter(m => m.id !== userMessage.id));
    } finally {
      setIsLoading(false);
    }
  };

  if (!hasApiKey) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Q&A Assistant</h1>
          <p className="text-muted-foreground mt-1">AI-powered due diligence question answering</p>
        </div>

        <Card className="border-warning">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center text-center space-y-4 py-8">
              <XCircle className="h-16 w-16 text-warning" />
              <div>
                <h3 className="text-lg font-semibold">API Key Required</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-md">
                  To use the Q&A Assistant, please configure your OpenAI API key in Settings.
                  This enables AI-powered analysis of your financial data.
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
        <h1 className="text-3xl font-bold text-foreground">Q&A Assistant</h1>
        <p className="text-muted-foreground mt-1">Ask questions about your financial data and due diligence</p>
      </div>

      {messages.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Suggested Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              {suggestedQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="justify-start h-auto py-3 text-left"
                  onClick={() => handleAskQuestion(question)}
                >
                  {question}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {messages.map((message) => (
          <Card key={message.id} className={message.role === 'user' ? 'bg-muted' : ''}>
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                  message.role === 'user' ? 'bg-primary' : 'bg-success'
                }`}>
                  <span className="text-primary-foreground font-semibold text-sm">
                    {message.role === 'user' ? 'U' : 'AI'}
                  </span>
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  
                  {message.sources && message.sources.length > 0 && (
                    <div className="flex items-start gap-2 mt-3 p-3 bg-muted rounded-lg">
                      <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <p className="text-xs font-medium text-foreground">Data Sources:</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {message.sources.join(', ')}
                        </p>
                      </div>
                    </div>
                  )}

                  {message.confidence && (
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        message.confidence === 'high' 
                          ? 'bg-success/10 text-success' 
                          : message.confidence === 'medium'
                          ? 'bg-warning/10 text-warning'
                          : 'bg-destructive/10 text-destructive'
                      }`}>
                        Confidence: {message.confidence}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {isLoading && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full flex items-center justify-center bg-success">
                  <Loader2 className="h-4 w-4 text-primary-foreground animate-spin" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Analyzing your data...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Card className="sticky bottom-0">
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask a question about your financial data..."
              className="min-h-[80px]"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAskQuestion(inputValue);
                }
              }}
            />
            <Button
              onClick={() => handleAskQuestion(inputValue)}
              disabled={isLoading || !inputValue.trim()}
              className="self-end"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default QAAssistant;
