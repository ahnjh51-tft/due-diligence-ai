import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchCompanyProfile, fetchCompetitors } from '@/lib/supabaseData';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, AlertCircle, Settings } from 'lucide-react';
import { ComparisonCard } from '@/components/competitor/ComparisonCard';
import { ComparisonTable } from '@/components/competitor/ComparisonTable';

import { Alert, AlertDescription } from '@/components/ui/alert';

const CompanyComparison = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedCompetitor1, setSelectedCompetitor1] = useState<string>('');
  const [selectedCompetitor2, setSelectedCompetitor2] = useState<string>('');

  const { data: myCompany } = useQuery({
    queryKey: ['company-profile'],
    queryFn: fetchCompanyProfile,
  });

  const { data: competitors = [] } = useQuery({
    queryKey: ['competitors'],
    queryFn: fetchCompetitors,
  });

  // Initialize from URL params
  useEffect(() => {
    const competitorIds = searchParams.get('competitors');
    if (competitorIds) {
      const [id1, id2] = competitorIds.split(',');
      if (id1) setSelectedCompetitor1(id1);
      if (id2) setSelectedCompetitor2(id2);
    }
  }, [searchParams]);

  // Update URL when selection changes
  useEffect(() => {
    const ids = [selectedCompetitor1, selectedCompetitor2].filter(Boolean);
    if (ids.length > 0) {
      navigate(`/competitor-intelligence/compare?competitors=${ids.join(',')}`, { replace: true });
    }
  }, [selectedCompetitor1, selectedCompetitor2, navigate]);

  const competitor1 = competitors.find(c => c.id === selectedCompetitor1);
  const competitor2 = competitors.find(c => c.id === selectedCompetitor2);

  const selectedCompanies = [myCompany, competitor1, competitor2].filter(Boolean);

  // Check if company profile is incomplete
  const isProfileIncomplete = !myCompany?.revenue || !myCompany?.estimated_value || !myCompany?.technology || !myCompany?.location;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="ghost" onClick={() => navigate('/competitor-intelligence')} className="mb-2">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Competitors
          </Button>
          <h1 className="text-3xl font-bold">Company Comparison</h1>
          <p className="text-muted-foreground mt-1">
            Compare your company with competitors side-by-side
          </p>
        </div>
      </div>

      {/* Profile Completion Alert */}
      {isProfileIncomplete && (
        <Alert className="border-warning bg-warning/10">
          <AlertCircle className="h-4 w-4 text-warning" />
          <AlertDescription className="flex items-center justify-between">
            <span className="text-sm">
              Complete your company profile to enable full comparison features including revenue trends and detailed metrics.
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/settings?tab=company')}
              className="ml-4"
            >
              <Settings className="h-4 w-4 mr-2" />
              Complete Profile
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Competitor Selection */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Competitor 1</label>
              <Select value={selectedCompetitor1} onValueChange={setSelectedCompetitor1}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a competitor" />
                </SelectTrigger>
                <SelectContent>
                  {competitors.map((comp) => (
                    <SelectItem key={comp.id} value={comp.id} disabled={comp.id === selectedCompetitor2}>
                      {comp.company_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Select Competitor 2 (Optional)</label>
              <Select 
                value={selectedCompetitor2 || "none"} 
                onValueChange={(value) => setSelectedCompetitor2(value === "none" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose another competitor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {competitors.map((comp) => (
                    <SelectItem key={comp.id} value={comp.id} disabled={comp.id === selectedCompetitor1}>
                      {comp.company_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedCompanies.length > 0 && (
        <>
          {/* Visual Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ComparisonCard
              name={myCompany?.name || 'My Company'}
              logo={myCompany?.logo_url}
              location={myCompany?.location}
              isMyCompany={true}
            />
            {competitor1 && (
              <ComparisonCard
                name={competitor1.company_name}
                logo={competitor1.logo_url}
                location={competitor1.location}
                status={competitor1.status}
              />
            )}
            {competitor2 && (
              <ComparisonCard
                name={competitor2.company_name}
                logo={competitor2.logo_url}
                location={competitor2.location}
                status={competitor2.status}
              />
            )}
          </div>

          {/* Detailed Comparison Table */}
          <ComparisonTable
            myCompany={myCompany}
            competitors={[competitor1, competitor2].filter(Boolean) as any[]}
          />
        </>
      )}

      {selectedCompanies.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">
              Select competitors above to start comparing
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CompanyComparison;
