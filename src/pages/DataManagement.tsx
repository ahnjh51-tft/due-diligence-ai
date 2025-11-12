import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileUploader } from '@/components/data/FileUploader';
import { BalanceSheetTable } from '@/components/data/BalanceSheetTable';
import { IncomeStatementTable } from '@/components/data/IncomeStatementTable';
import { CashFlowTable } from '@/components/data/CashFlowTable';
import { KPIMatrixTable } from '@/components/data/KPIMatrixTable';
import { AnnotationList } from '@/components/annotations/AnnotationList';
import { AnnotationDialog } from '@/components/annotations/AnnotationDialog';
import { PeriodAnnotationButton } from '@/components/annotations/PeriodAnnotationButton';
import { AnnotationTooltip } from '@/components/annotations/AnnotationTooltip';
import { AddBalanceSheetDialog } from '@/components/data/AddBalanceSheetDialog';
import { AddIncomeStatementDialog } from '@/components/data/AddIncomeStatementDialog';
import { AddCashFlowDialog } from '@/components/data/AddCashFlowDialog';
import { AddSegmentDialog } from '@/components/data/AddSegmentDialog';
import { 
  parseExcelFile, 
  parseCSVFile, 
  mapToBalanceSheet,
  mapToIncomeStatement,
  mapToCashFlow,
  mapToKPIData,
  mapToSegmentData,
  exportToCSV, 
  exportToExcel 
} from '@/lib/fileParser';
import {
  insertBalanceSheetData,
  insertIncomeStatementData,
  insertCashFlowData,
  insertKPIData,
  insertSegmentData,
  insertBalanceSheet,
  insertIncomeStatement,
  insertCashFlow,
  insertSegment,
  deleteAllBalanceSheet,
  deleteAllIncomeStatement,
  deleteAllCashFlow,
  deleteAllKPIs,
  deleteAllSegments,
  deleteAllAnnotations,
  fetchBalanceSheet,
  fetchIncomeStatement,
  fetchCashFlowStatement,
  fetchKPIs,
  fetchSegments,
  fetchAnnotations,
  updateAnnotation,
  insertAnnotation,
  deleteAnnotation
} from '@/lib/supabaseData';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, Trash2, FileText, DollarSign, Wallet, TrendingUp, Layers, MessageSquare } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

const DataManagement = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [addBalanceSheetOpen, setAddBalanceSheetOpen] = useState(false);
  const [addIncomeStatementOpen, setAddIncomeStatementOpen] = useState(false);
  const [addCashFlowOpen, setAddCashFlowOpen] = useState(false);
  const [addSegmentOpen, setAddSegmentOpen] = useState(false);
  const [annotationDialog, setAnnotationDialog] = useState<{
    open: boolean;
    annotation?: any;
    chartId: string;
    dataPoint: string;
    context?: {
      table_name?: string;
      period?: string;
      metric_name?: string;
    };
  }>({
    open: false,
    chartId: '',
    dataPoint: ''
  });

  const { data: annotationsRaw = [] } = useQuery({
    queryKey: ['annotations'],
    queryFn: fetchAnnotations
  });

  // Map snake_case to camelCase for annotation interface compatibility
  const annotations = annotationsRaw.map(a => ({
    id: a.id,
    chartId: a.chart_id,
    dataPoint: a.data_point,
    note: a.note,
    tag: a.tag as "Event" | "Explanation" | "Milestone" | "Red Flag",
    color: a.color || '#3b82f6',
    createdAt: new Date(a.created_at),
    created_at: a.created_at,
    table_name: a.table_name,
    period: a.period,
    metric_name: a.metric_name
  }));

  const { data: kpis = [] } = useQuery({
    queryKey: ['kpis'],
    queryFn: fetchKPIs
  });

  const { data: segments = [] } = useQuery({
    queryKey: ['segments'],
    queryFn: fetchSegments
  });

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      let result;
      
      if (file.name.endsWith('.csv')) {
        result = await parseCSVFile(file);
      } else {
        result = await parseExcelFile(file);
      }

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Failed to parse file');
      }

      // Insert based on detected type
      if (result.dataType === 'balance_sheet') {
        const mapped = mapToBalanceSheet(result.data);
        await insertBalanceSheetData(mapped);
      } else if (result.dataType === 'income_statement') {
        const mapped = mapToIncomeStatement(result.data);
        await insertIncomeStatementData(mapped);
      } else if (result.dataType === 'cash_flow') {
        const mapped = mapToCashFlow(result.data);
        await insertCashFlowData(mapped);
      } else if (result.dataType === 'kpi') {
        const mapped = mapToKPIData(result.data);
        await insertKPIData(mapped);
      } else if (result.dataType === 'segment') {
        const mapped = mapToSegmentData(result.data);
        await insertSegmentData(mapped);
      }

      queryClient.invalidateQueries();
      
      toast({
        title: 'File uploaded successfully',
        description: `Imported ${result.data.length} ${result.dataType} records`
      });
    } catch (error) {
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Failed to upload file',
        variant: 'destructive'
      });
    } finally {
      setUploading(false);
    }
  };

  const handleClearAll = async () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      try {
        await Promise.all([
          deleteAllBalanceSheet(),
          deleteAllIncomeStatement(),
          deleteAllCashFlow(),
          deleteAllKPIs(),
          deleteAllSegments(),
          deleteAllAnnotations()
        ]);
        queryClient.invalidateQueries();
        toast({
          title: 'Data cleared',
          description: 'All data has been cleared'
        });
      } catch (error) {
        toast({
          title: 'Clear failed',
          description: error instanceof Error ? error.message : 'Failed to clear data',
          variant: 'destructive'
        });
      }
    }
  };

  const handleExportBalanceSheet = async () => {
    const data = await fetchBalanceSheet();
    exportToExcel(data, 'balance_sheet.xlsx', 'Balance Sheet');
    toast({ title: 'Export successful', description: 'Balance sheet exported' });
  };

  const handleExportIncomeStatement = async () => {
    const data = await fetchIncomeStatement();
    exportToExcel(data, 'income_statement.xlsx', 'Income Statement');
    toast({ title: 'Export successful', description: 'Income statement exported' });
  };

  const handleExportCashFlow = async () => {
    const data = await fetchCashFlowStatement();
    exportToExcel(data, 'cash_flow.xlsx', 'Cash Flow');
    toast({ title: 'Export successful', description: 'Cash flow exported' });
  };

  const handleExportKPIs = async () => {
    const data = await fetchKPIs();
    exportToCSV(data, 'kpis.csv');
    toast({ title: 'Export successful', description: 'KPIs exported' });
  };

  const handleExportSegments = async () => {
    const data = await fetchSegments();
    exportToCSV(data, 'segments.csv');
    toast({ title: 'Export successful', description: 'Segments exported' });
  };

  // Group KPIs by name for time-series display
  const kpiTimeSeries = kpis.reduce((acc: any, kpi) => {
    if (!acc[kpi.name]) acc[kpi.name] = [];
    acc[kpi.name].push(kpi);
    return acc;
  }, {});

  // Group segments by name for time-series display
  const segmentTimeSeries = segments.reduce((acc: any, seg) => {
    if (!acc[seg.name]) acc[seg.name] = [];
    acc[seg.name].push(seg);
    return acc;
  }, {});

  // Handlers for adding new rows
  const handleAddBalanceSheet = async (data: any) => {
    await insertBalanceSheet(data);
    queryClient.invalidateQueries({ queryKey: ['balance-sheet'] });
    toast({ title: 'Success', description: 'Balance sheet entry added' });
  };

  const handleAddIncomeStatement = async (data: any) => {
    await insertIncomeStatement(data);
    queryClient.invalidateQueries({ queryKey: ['income-statement'] });
    toast({ title: 'Success', description: 'Income statement entry added' });
  };

  const handleAddCashFlow = async (data: any) => {
    await insertCashFlow(data);
    queryClient.invalidateQueries({ queryKey: ['cash-flow'] });
    toast({ title: 'Success', description: 'Cash flow entry added' });
  };

  const handleAddSegment = async (data: any) => {
    await insertSegment(data);
    queryClient.invalidateQueries({ queryKey: ['segments'] });
    toast({ title: 'Success', description: 'Segment entry added' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Data Management</h1>
          <p className="text-muted-foreground mt-1">Upload, edit, and manage your financial data</p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleClearAll} variant="outline" size="sm">
          <Trash2 className="w-4 h-4 mr-2" />
          Clear All Data
        </Button>
      </div>

      <Tabs defaultValue="upload" className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="upload">
            <Upload className="w-4 h-4 mr-2" />
            Upload
          </TabsTrigger>
          <TabsTrigger value="balance">
            <Wallet className="w-4 h-4 mr-2" />
            Balance Sheet
          </TabsTrigger>
          <TabsTrigger value="income">
            <FileText className="w-4 h-4 mr-2" />
            Income
          </TabsTrigger>
          <TabsTrigger value="cashflow">
            <DollarSign className="w-4 h-4 mr-2" />
            Cash Flow
          </TabsTrigger>
          <TabsTrigger value="kpis">
            <TrendingUp className="w-4 h-4 mr-2" />
            KPIs
          </TabsTrigger>
          <TabsTrigger value="segments">
            <Layers className="w-4 h-4 mr-2" />
            Segments
          </TabsTrigger>
          <TabsTrigger value="annotations">
            <MessageSquare className="w-4 h-4 mr-2" />
            Annotations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upload Financial Data</CardTitle>
              <CardDescription>
                Upload Excel or CSV files. The system will automatically detect the data type (Balance Sheet, Income Statement, Cash Flow, KPIs, or Segments)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FileUploader onFileUpload={handleFileUpload} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="balance" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Balance Sheet</CardTitle>
                  <CardDescription>Click any cell to edit values inline</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setAddBalanceSheetOpen(true)} variant="default" size="sm">
                    Add Row
                  </Button>
                  <Button onClick={handleExportBalanceSheet} variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <BalanceSheetTable onAnnotationClick={(period) => {
                setAnnotationDialog({
                  open: true,
                  chartId: 'balance_sheet',
                  dataPoint: period,
                  context: { table_name: 'balance_sheet', period }
                });
              }} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="income" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Income Statement</CardTitle>
                  <CardDescription>Click any cell to edit values inline</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setAddIncomeStatementOpen(true)} variant="default" size="sm">
                    Add Row
                  </Button>
                  <Button onClick={handleExportIncomeStatement} variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <IncomeStatementTable onAnnotationClick={(period) => {
                setAnnotationDialog({
                  open: true,
                  chartId: 'income_statement',
                  dataPoint: period,
                  context: { table_name: 'income_statement', period }
                });
              }} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cashflow" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Cash Flow Statement</CardTitle>
                  <CardDescription>Click any cell to edit values inline</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setAddCashFlowOpen(true)} variant="default" size="sm">
                    Add Row
                  </Button>
                  <Button onClick={handleExportCashFlow} variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CashFlowTable onAnnotationClick={(period) => {
                setAnnotationDialog({
                  open: true,
                  chartId: 'cash_flow_statement',
                  dataPoint: period,
                  context: { table_name: 'cash_flow_statement', period }
                });
              }} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="kpis" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>KPI Matrix</CardTitle>
                  <CardDescription>Key Performance Indicators across periods</CardDescription>
                </div>
                <Button onClick={handleExportKPIs} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <KPIMatrixTable 
                kpis={kpis}
                annotations={annotations}
                onAnnotationClick={(period, metricName) => {
                  setAnnotationDialog({
                    open: true,
                    chartId: 'kpis',
                    dataPoint: `${period} - ${metricName}`,
                    context: { table_name: 'kpis', period, metric_name: metricName }
                  });
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Segment Data</CardTitle>
                  <CardDescription>Segment performance by period</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setAddSegmentOpen(true)} variant="default" size="sm">
                    Add Row
                  </Button>
                  <Button onClick={handleExportSegments} variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {Object.entries(segmentTimeSeries).map(([segmentName, data]: [string, any]) => (
                <div key={segmentName} className="space-y-3">
                  <h3 className="font-semibold text-foreground">{segmentName}</h3>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Period</TableHead>
                          <TableHead>Revenue</TableHead>
                          <TableHead>Growth %</TableHead>
                          <TableHead>Margin %</TableHead>
                          <TableHead className="text-center">Notes</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.map((seg: any) => {
                          const segmentAnnotations = annotations.filter(
                            a => a.period === seg.period && a.metric_name === segmentName && a.table_name === 'segments'
                          );
                          const hasAnnotation = segmentAnnotations.length > 0;
                          
                          return (
                            <TableRow key={seg.id}>
                              <TableCell>{seg.period}</TableCell>
                              <TableCell>${(seg.revenue / 1000000).toFixed(1)}M</TableCell>
                              <TableCell>{seg.growth}%</TableCell>
                              <TableCell>{seg.margin}%</TableCell>
                              <TableCell className="text-center">
                                {hasAnnotation ? (
                                  <AnnotationTooltip annotations={segmentAnnotations}>
                                    <PeriodAnnotationButton
                                      onClick={() => {
                                        setAnnotationDialog({
                                          open: true,
                                          chartId: 'segments',
                                          dataPoint: `${seg.period} - ${segmentName}`,
                                          context: { table_name: 'segments', period: seg.period, metric_name: segmentName }
                                        });
                                      }}
                                      hasAnnotation={true}
                                    />
                                  </AnnotationTooltip>
                                ) : (
                                  <PeriodAnnotationButton
                                    onClick={() => {
                                      setAnnotationDialog({
                                        open: true,
                                        chartId: 'segments',
                                        dataPoint: `${seg.period} - ${segmentName}`,
                                        context: { table_name: 'segments', period: seg.period, metric_name: segmentName }
                                      });
                                    }}
                                    hasAnnotation={false}
                                  />
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ))}
              {Object.keys(segmentTimeSeries).length === 0 && (
                <div className="text-center p-12 border rounded-lg">
                  <p className="text-muted-foreground">No segment data yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Upload a file to get started</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="annotations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Annotations & Notes</CardTitle>
              <CardDescription>
                View and manage all your chart annotations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AnnotationList
                annotations={annotations}
                onEdit={(annotation) => setAnnotationDialog({
                  open: true,
                  annotation,
                  chartId: annotation.chartId,
                  dataPoint: annotation.dataPoint
                })}
                onDelete={async (id) => {
                  await deleteAnnotation(id);
                  queryClient.invalidateQueries({ queryKey: ['annotations'] });
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AnnotationDialog
        open={annotationDialog.open}
        onClose={() => setAnnotationDialog({ ...annotationDialog, open: false })}
        annotation={annotationDialog.annotation}
        chartId={annotationDialog.chartId}
        dataPoint={annotationDialog.dataPoint}
        context={annotationDialog.context}
        onSave={async (annotation) => {
          const annotationData: any = {
            chart_id: annotation.chartId,
            data_point: annotation.dataPoint,
            note: annotation.note,
            tag: annotation.tag,
            color: annotation.color
          };
          
          // Add context fields if available
          if (annotationDialog.context) {
            annotationData.table_name = annotationDialog.context.table_name;
            annotationData.period = annotationDialog.context.period;
            annotationData.metric_name = annotationDialog.context.metric_name;
          }
          
          if (annotationDialog.annotation) {
            await updateAnnotation(annotationDialog.annotation.id, annotationData);
          } else {
            await insertAnnotation(annotationData);
          }
          queryClient.invalidateQueries({ queryKey: ['annotations'] });
        }}
        onDelete={async (id) => {
          await deleteAnnotation(id);
          queryClient.invalidateQueries({ queryKey: ['annotations'] });
        }}
      />

      <AddBalanceSheetDialog
        open={addBalanceSheetOpen}
        onOpenChange={setAddBalanceSheetOpen}
        onSave={handleAddBalanceSheet}
      />

      <AddIncomeStatementDialog
        open={addIncomeStatementOpen}
        onOpenChange={setAddIncomeStatementOpen}
        onSave={handleAddIncomeStatement}
      />

      <AddCashFlowDialog
        open={addCashFlowOpen}
        onOpenChange={setAddCashFlowOpen}
        onSave={handleAddCashFlow}
      />

      <AddSegmentDialog
        open={addSegmentOpen}
        onOpenChange={setAddSegmentOpen}
        onSave={handleAddSegment}
      />
    </div>
  );
};

export default DataManagement;
