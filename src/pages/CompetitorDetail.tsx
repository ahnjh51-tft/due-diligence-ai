import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchCompetitorById, fetchCompetitorNews, refreshCompetitorData } from '@/lib/supabaseData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building2, TrendingUp, ExternalLink, Calendar, Newspaper, RefreshCw, Users, MapPin, Linkedin, Globe, Twitter, DollarSign } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

const CompetitorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: competitor, isLoading: isLoadingCompetitor } = useQuery({
    queryKey: ['competitor', id],
    queryFn: () => fetchCompetitorById(id!),
    enabled: !!id,
  });

  const { data: news, isLoading: isLoadingNews } = useQuery({
    queryKey: ['competitor-news', id],
    queryFn: () => fetchCompetitorNews(id!),
    enabled: !!id,
  });

  const refreshMutation = useMutation({
    mutationFn: () => {
      if (!competitor) throw new Error('Competitor not found');
      return refreshCompetitorData(competitor.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['competitor', id] });
      queryClient.invalidateQueries({ queryKey: ['competitor-news', id] });
      queryClient.invalidateQueries({ queryKey: ['competitors'] });
      toast({
        title: 'Success',
        description: 'Competitor data updated successfully',
      });
      setIsRefreshing(false);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      setIsRefreshing(false);
    },
  });

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshMutation.mutate();
  };

  const formatCurrency = (value: number | null) => {
    if (!value) return 'N/A';
    if (value >= 1000000000) return `$${(value / 1000000000).toFixed(2)}B`;
    if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
    return `$${(value / 1000).toFixed(0)}K`;
  };

  if (isLoadingCompetitor) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!competitor) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">Competitor not found.</p>
            <Button onClick={() => navigate('/competitor-intelligence')} className="mt-4">
              Back to List
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/competitor-intelligence')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Competitors
        </Button>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
          <Button onClick={() => navigate(`/competitor-intelligence/compare?competitors=${id}`)}>
            Add to Comparison
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                  <img 
                    src={competitor.logo_url || `https://placehold.co/200x200/e2e8f0/64748b?text=${competitor.company_name.charAt(0)}`}
                    alt={competitor.company_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold">{competitor.company_name}</h1>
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
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Last updated {formatDistanceToNow(new Date(competitor.last_updated), { addSuffix: true })}
                      </p>
                      <div className="flex items-center gap-4 text-muted-foreground mt-2 flex-wrap text-sm">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>{competitor.location}</span>
                        </div>
                        {competitor.employee_count && (
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            <span>{competitor.employee_count}</span>
                          </div>
                        )}
                        {competitor.founded_year && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Founded {new Date(competitor.founded_year).getFullYear()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    {competitor.category && (
                      <Badge variant="outline">{competitor.category}</Badge>
                    )}
                    {competitor.company_type && (
                      <Badge variant="secondary">{competitor.company_type}</Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-2">From LinkedIn</p>
                  <p className="text-muted-foreground leading-relaxed">{competitor.description}</p>
                </div>
                
                {/* Social Links */}
                {(competitor.linkedin_url || competitor.crunchbase_url || competitor.twitter_url) && (
                  <div className="flex gap-2 pt-4 border-t">
                    {competitor.linkedin_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={competitor.linkedin_url} target="_blank" rel="noopener noreferrer">
                          <Linkedin className="w-4 h-4 mr-2" />
                          LinkedIn
                        </a>
                      </Button>
                    )}
                    {competitor.crunchbase_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={competitor.crunchbase_url} target="_blank" rel="noopener noreferrer">
                          <Globe className="w-4 h-4 mr-2" />
                          Crunchbase
                        </a>
                      </Button>
                    )}
                    {competitor.twitter_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={competitor.twitter_url} target="_blank" rel="noopener noreferrer">
                          <Twitter className="w-4 h-4 mr-2" />
                          Twitter
                        </a>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {competitor.technology && (
            <Card>
              <CardHeader>
                <CardTitle>Technology & Focus</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {competitor.technology?.split(',').map((tech, idx) => (
                    <Badge key={idx} variant="secondary">{tech.trim()}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Newspaper className="w-5 h-5" />
                Recent News & Articles
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingNews ? (
                <div className="space-y-4">
                  {[1, 2].map(i => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-full"></div>
                    </div>
                  ))}
                </div>
              ) : news && news.length > 0 ? (
                <div className="space-y-4">
                  {news.map((article) => (
                    <div key={article.id} className="border-b pb-4 last:border-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">{article.title}</h4>
                          <p className="text-sm text-muted-foreground mb-2">{article.summary}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            {article.published_date && (
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(article.published_date), 'MMM d, yyyy')}
                              </div>
                            )}
                          </div>
                        </div>
                        {article.source_url && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => window.open(article.source_url, '_blank')}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No recent news available.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Financial Snapshot</CardTitle>
              <p className="text-xs text-muted-foreground">Data from Crustdata</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Annual Revenue</p>
                </div>
                <p className="text-3xl font-bold text-primary">{formatCurrency(competitor.revenue)}</p>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Estimated Valuation</p>
                </div>
                <p className="text-2xl font-semibold">{formatCurrency(competitor.estimated_value)}</p>
                <p className="text-xs text-muted-foreground mt-1">Based on 10x revenue multiple</p>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-2">Acquisition Status</p>
                <div className="space-y-2">
                  <Badge 
                    variant="outline"
                    className={
                      competitor.status === 'sold' 
                        ? 'bg-green-50 text-green-700 border-green-200' 
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }
                  >
                    {competitor.status === 'sold' ? 'Acquired ✓' : 'Active'}
                  </Badge>
                  {competitor.status === 'sold' && (
                    <p className="text-xs text-muted-foreground">
                      Acquisition price not available (Crustdata limitation)
                    </p>
                  )}
                  {competitor.sale_price && (
                    <div className="mt-2">
                      <p className="text-xs text-muted-foreground">Manual entry:</p>
                      <p className="text-lg font-semibold">{formatCurrency(competitor.sale_price)}</p>
                    </div>
                  )}
                </div>
              </div>

              {competitor.ipo_date && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">IPO Date</p>
                  <p className="font-medium">{new Date(competitor.ipo_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Strategic Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                {competitor.status === 'sold' ? (
                  <>
                    <p className="text-muted-foreground">
                      This company has been successfully acquired, indicating strong market validation 
                      and strategic value in the {competitor.category} space.
                    </p>
                    <p className="text-muted-foreground">
                      The acquisition price of {formatCurrency(competitor.sale_price)} provides a 
                      benchmark for similar companies in this sector.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-muted-foreground">
                      Currently valued at {formatCurrency(competitor.estimated_value)}, this company 
                      represents an active player in the {competitor.category} market.
                    </p>
                    {competitor.revenue && (
                      <p className="text-muted-foreground">
                        With annual revenue of {formatCurrency(competitor.revenue)}, the company 
                        demonstrates strong market traction.
                      </p>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CompetitorDetail;
