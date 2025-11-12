import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CheckCircle2, XCircle, Loader2, Eye, EyeOff, Building2 } from "lucide-react";
import { storage } from "@/lib/storage";
import { testApiKey } from "@/lib/openai";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchCompanyProfile, updateCompanyProfile } from '@/lib/supabaseData';
import { Textarea } from "@/components/ui/textarea";

const Settings = () => {
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState<'connected' | 'disconnected' | 'testing'>('disconnected');
  const [selectedModel, setSelectedModel] = useState("gpt-4");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Company profile state
  const [companyForm, setCompanyForm] = useState({
    name: '',
    industry: '',
    description: '',
    revenue: '',
    estimated_value: '',
    technology: '',
    location: '',
    logo_url: '',
  });

  const { data: companyProfile, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['company-profile'],
    queryFn: fetchCompanyProfile,
  });

  const updateProfileMutation = useMutation({
    mutationFn: updateCompanyProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['company-profile'] });
      toast({
        title: "Success!",
        description: "Company profile updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update company profile",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const savedKey = storage.getApiKey();
    if (savedKey) {
      setApiKey(savedKey);
      setKeyStatus('connected');
    }
  }, []);

  useEffect(() => {
    if (companyProfile) {
      setCompanyForm({
        name: companyProfile.name || '',
        industry: companyProfile.industry || '',
        description: companyProfile.description || '',
        revenue: companyProfile.revenue?.toString() || '',
        estimated_value: companyProfile.estimated_value?.toString() || '',
        technology: companyProfile.technology || '',
        location: companyProfile.location || '',
        logo_url: companyProfile.logo_url || '',
      });
    }
  }, [companyProfile]);

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      toast({
        title: "Error",
        description: "Please enter an API key",
        variant: "destructive",
      });
      return;
    }

    setIsTestingKey(true);
    setKeyStatus('testing');

    try {
      const isValid = await testApiKey(apiKey);
      
      if (isValid) {
        storage.setApiKey(apiKey);
        setKeyStatus('connected');
        toast({
          title: "Success!",
          description: "API key validated and saved successfully",
        });
      } else {
        setKeyStatus('disconnected');
        toast({
          title: "Invalid API Key",
          description: "The API key you entered is not valid. Please check and try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      setKeyStatus('disconnected');
      toast({
        title: "Connection Error",
        description: "Failed to test API key. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsTestingKey(false);
    }
  };

  const handleClearKey = () => {
    storage.clearApiKey();
    setApiKey("");
    setKeyStatus('disconnected');
    toast({
      title: "API Key Cleared",
      description: "Your OpenAI API key has been removed",
    });
  };

  const handleSaveCompanyProfile = () => {
    if (!companyProfile?.id) return;

    updateProfileMutation.mutate({
      id: companyProfile.id,
      updates: {
        name: companyForm.name,
        industry: companyForm.industry,
        description: companyForm.description,
        revenue: companyForm.revenue ? parseFloat(companyForm.revenue) : null,
        estimated_value: companyForm.estimated_value ? parseFloat(companyForm.estimated_value) : null,
        technology: companyForm.technology,
        location: companyForm.location,
        logo_url: companyForm.logo_url,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Configure your application preferences and API keys</p>
      </div>

      <Tabs defaultValue="api" className="space-y-4">
        <TabsList>
          <TabsTrigger value="api">API Configuration</TabsTrigger>
          <TabsTrigger value="company">Company Profile</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
        </TabsList>

        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>OpenAI API Configuration</CardTitle>
              <CardDescription>
                Configure your OpenAI API key to enable AI-powered features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="apiKey">OpenAI API Key</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="apiKey"
                      type={showApiKey ? "text" : "password"}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-..."
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full"
                      onClick={() => setShowApiKey(!showApiKey)}
                    >
                      {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <Button 
                    onClick={handleTestConnection}
                    disabled={isTestingKey || !apiKey.trim()}
                  >
                    {isTestingKey ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      'Test & Save'
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Don't have an API key?{" "}
                  <a 
                    href="https://platform.openai.com/api-keys" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Get one from OpenAI
                  </a>
                </p>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted">
                {keyStatus === 'connected' && (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-success" />
                    <span className="text-sm font-medium text-success">Connected ✓</span>
                  </>
                )}
                {keyStatus === 'disconnected' && (
                  <>
                    <XCircle className="h-5 w-5 text-destructive" />
                    <span className="text-sm font-medium text-destructive">Not Connected ✗</span>
                  </>
                )}
                {keyStatus === 'testing' && (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    <span className="text-sm font-medium text-primary">Testing connection...</span>
                  </>
                )}
              </div>

              {keyStatus === 'connected' && (
                <Button variant="destructive" onClick={handleClearKey}>
                  Clear API Key
                </Button>
              )}

              <div className="space-y-2 pt-4 border-t">
                <Label htmlFor="model">AI Model</Label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger id="model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4">GPT-4 (Recommended - Best Results)</SelectItem>
                    <SelectItem value="gpt-4-turbo">GPT-4 Turbo (Faster)</SelectItem>
                    <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo (Cheaper)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  GPT-4 provides the best results for financial analysis
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t">
                <h4 className="font-medium">AI Features</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Q&A Assistant</Label>
                      <p className="text-xs text-muted-foreground">Answer due diligence questions</p>
                    </div>
                    <Switch checked={keyStatus === 'connected'} disabled />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-responder</Label>
                      <p className="text-xs text-muted-foreground">Generate auditor responses</p>
                    </div>
                    <Switch checked={keyStatus === 'connected'} disabled />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>AI Advisor</Label>
                      <p className="text-xs text-muted-foreground">Business insights and recommendations</p>
                    </div>
                    <Switch checked={keyStatus === 'connected'} disabled />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Data Validation</Label>
                      <p className="text-xs text-muted-foreground">Smart data quality checks</p>
                    </div>
                    <Switch checked={keyStatus === 'connected'} disabled />
                  </div>
                </div>
                {keyStatus !== 'connected' && (
                  <p className="text-xs text-warning">⚠️ API Key Required - Configure above to enable features</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="company" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle>Company Profile</CardTitle>
                  <CardDescription>
                    Complete your company information for accurate competitor comparisons
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingProfile ? (
                <div className="space-y-4">
                  <div className="h-10 bg-muted animate-pulse rounded" />
                  <div className="h-10 bg-muted animate-pulse rounded" />
                  <div className="h-20 bg-muted animate-pulse rounded" />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      value={companyForm.name}
                      onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                      placeholder="e.g., TechCorp Inc."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry *</Label>
                    <Input
                      id="industry"
                      value={companyForm.industry}
                      onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                      placeholder="e.g., B2B SaaS, FinTech, E-commerce"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={companyForm.description}
                      onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                      placeholder="Brief description of your company and what it does"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="revenue">Annual Revenue ($)</Label>
                      <Input
                        id="revenue"
                        type="number"
                        value={companyForm.revenue}
                        onChange={(e) => setCompanyForm({ ...companyForm, revenue: e.target.value })}
                        placeholder="e.g., 5000000"
                      />
                      <p className="text-xs text-muted-foreground">Used for comparison charts</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="estimatedValue">Estimated Value ($)</Label>
                      <Input
                        id="estimatedValue"
                        type="number"
                        value={companyForm.estimated_value}
                        onChange={(e) => setCompanyForm({ ...companyForm, estimated_value: e.target.value })}
                        placeholder="e.g., 25000000"
                      />
                      <p className="text-xs text-muted-foreground">Company valuation estimate</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="technology">Technology Stack</Label>
                    <Input
                      id="technology"
                      value={companyForm.technology}
                      onChange={(e) => setCompanyForm({ ...companyForm, technology: e.target.value })}
                      placeholder="e.g., React, Node.js, PostgreSQL, AWS"
                    />
                    <p className="text-xs text-muted-foreground">Comma-separated list of technologies</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={companyForm.location}
                      onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                      placeholder="e.g., San Francisco, CA"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="logoUrl">Logo URL</Label>
                    <Input
                      id="logoUrl"
                      value={companyForm.logo_url}
                      onChange={(e) => setCompanyForm({ ...companyForm, logo_url: e.target.value })}
                      placeholder="https://example.com/logo.png"
                    />
                    <p className="text-xs text-muted-foreground">URL to your company logo</p>
                  </div>

                  <Button
                    onClick={handleSaveCompanyProfile}
                    disabled={updateProfileMutation.isPending || !companyForm.name || !companyForm.industry}
                  >
                    {updateProfileMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Save Company Profile'
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Display Preferences</CardTitle>
              <CardDescription>Customize how data is displayed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select defaultValue="usd">
                  <SelectTrigger id="currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="usd">USD ($)</SelectItem>
                    <SelectItem value="eur">EUR (€)</SelectItem>
                    <SelectItem value="gbp">GBP (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateFormat">Date Format</Label>
                <Select defaultValue="mdy">
                  <SelectTrigger id="dateFormat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                    <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                    <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fiscalYear">Fiscal Year Start</Label>
                <Select defaultValue="jan">
                  <SelectTrigger id="fiscalYear">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="jan">January</SelectItem>
                    <SelectItem value="apr">April</SelectItem>
                    <SelectItem value="jul">July</SelectItem>
                    <SelectItem value="oct">October</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button>Save Preferences</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
