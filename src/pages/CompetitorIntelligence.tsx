import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchCompetitors, refreshCompetitorData } from '@/lib/supabaseData';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, TrendingUp, LayoutGrid, Table, Search, RefreshCw, Users } from 'lucide-react';
import { CompetitorTableView } from '@/components/competitor/CompetitorTableView';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

const CompetitorIntelligence = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  const { data: competitors = [], isLoading } = useQuery({
    queryKey: ['competitors'],
    queryFn: fetchCompetitors,
  });

  const refreshMutation = useMutation({
    mutationFn: (competitorId: string) =>
      refreshCompetitorData(competitorId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitors'] });
      toast({
        title: 'Success',
        description: 'Competitor data updated successfully',
      });
      setRefreshingId(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      setRefreshingId(null);
    },
  });

  const handleRefresh = (competitorId: string) => {
    setRefreshingId(competitorId);
    refreshMutation.mutate(competitorId);
  };

  const formatCurrency = (value: number | null) => {
    if (!value) return 'N/A';
    if (value >= 1000000000) return `$${(value / 1000000000).toFixed(1)}B`;
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    return `$${(value / 1000).toFixed(0)}K`;
  };

  const filteredCompetitors = competitors?.filter(comp => {
    const matchesSearch = comp.company_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || comp.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || comp.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const categories = [...new Set(competitors?.map(c => c.category).filter(Boolean))];

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Building2 className="w-8 h-8" />
              Competitor Intelligence
            </h1>
            <p className="text-muted-foreground mt-1">
              Track data science and AI/ML companies, acquisitions, and market trends
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate('/competitor-intelligence/compare')}
            >
              Compare Companies
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="seeking">Seeking</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('table')}
            >
              <Table className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'table' ? (
        <CompetitorTableView competitors={filteredCompetitors || []} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompetitors?.map((competitor) => (
            <Card 
              key={competitor.id}
              className="hover:shadow-lg transition-shadow cursor-pointer relative overflow-hidden"
              onClick={() => navigate(`/competitor-intelligence/${competitor.id}`)}
            >
              {competitor.created_at && new Date(competitor.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) && (
                <div className="absolute top-3 right-3 z-10">
                  <Badge className="bg-primary text-primary-foreground">NEW</Badge>
                </div>
              )}
              
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    <img 
                      src={competitor.logo_url || `https://placehold.co/200x200/e2e8f0/64748b?text=${competitor.company_name.charAt(0)}`}
                      alt={competitor.company_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate">{competitor.company_name}</h3>
                    <p className="text-sm text-muted-foreground truncate">{competitor.location}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Estimated Value</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(competitor.estimated_value)}</p>
                  </div>
                  
                  {competitor.revenue && (
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Revenue:</span>
                      <span className="font-semibold">{formatCurrency(competitor.revenue)}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge 
                    variant="outline"
                    className={
                      competitor.status === 'sold' ? 'bg-green-50 text-green-700 border-green-200' :
                      competitor.status === 'seeking' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                      'bg-blue-50 text-blue-700 border-blue-200'
                    }
                  >
                    {competitor.status.charAt(0).toUpperCase() + competitor.status.slice(1)}
                  </Badge>
                  {competitor.category && (
                    <Badge variant="secondary">{competitor.category}</Badge>
                  )}
                  {competitor.employee_count && (
                    <Badge variant="outline">
                      <Users className="w-3 h-3 mr-1" />
                      {competitor.employee_count}
                    </Badge>
                  )}
                  {competitor.company_type && (
                    <Badge variant="outline">{competitor.company_type}</Badge>
                  )}
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2">
                  {competitor.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex flex-col text-xs text-muted-foreground">
                    <span>Updated {formatDistanceToNow(new Date(competitor.last_updated), { addSuffix: true })}</span>
                    {competitor.founded_year && (
                      <span>Founded {new Date(competitor.founded_year).getFullYear()}</span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRefresh(competitor.id);
                    }}
                    disabled={refreshingId === competitor.id}
                  >
                    <RefreshCw className={`w-4 h-4 ${refreshingId === competitor.id ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filteredCompetitors?.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No competitors found matching your filters.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CompetitorIntelligence;
