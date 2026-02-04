import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  FileDown, FileUp, FileText, AlertCircle, CheckCircle, 
  TrendingUp, TrendingDown, Download, Upload, BarChart3
} from 'lucide-react';
import { reportApi } from '@/lib/report-api';
import { ComprehensiveReport, ReportFilter, ExportRequest, CSVImportResult } from '@/types/report';
import { toast } from 'sonner';

const COLORS = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#ef4444',
  critical: '#991b1b'
};

export function ReportsPage() {
  const [report, setReport] = useState<ComprehensiveReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<ReportFilter>({});
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [exportType, setExportType] = useState<'vendors' | 'assessments' | 'questions'>('vendors');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<CSVImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await reportApi.generateComprehensiveReport(filters);
      setReport(data);
    } catch (error: any) {
      console.error('Failed to load report:', error);
      toast.error('Failed to load report: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const request: ExportRequest = {
        format: exportFormat,
        type: exportType,
        filters,
        includeDetails: true
      };
      
      await reportApi.exportAndDownload(request);
      toast.success(`${exportType} exported successfully as ${exportFormat.toUpperCase()}`);
    } catch (error: any) {
      console.error('Export failed:', error);
      toast.error('Export failed: ' + (error.message || 'Unknown error'));
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await reportApi.downloadTemplate('questions');
      toast.success('Template downloaded successfully');
    } catch (error: any) {
      console.error('Template download failed:', error);
      toast.error('Template download failed: ' + (error.message || 'Unknown error'));
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please select a CSV file');
      return;
    }

    setImporting(true);
    setImportResult(null);

    try {
      const csvData = await reportApi.parseCSVFile(file);
      const result = await reportApi.importQuestionsFromCSV(csvData);
      setImportResult(result);

      if (result.success > 0) {
        toast.success(`Successfully imported ${result.success} questions`);
      }
      if (result.failed > 0) {
        toast.warning(`${result.failed} questions failed to import`);
      }
    } catch (error: any) {
      console.error('Import failed:', error);
      toast.error('Import failed: ' + (error.message || 'Unknown error'));
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (loading && !report) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Generating report...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-8">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Failed to load report. Please try again.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
              <p className="text-muted-foreground">
                Comprehensive reporting and data management
              </p>
            </div>
          </div>
          <Button onClick={loadReport} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh Report'}
          </Button>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Vendors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{report.summary.totalVendors}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{report.summary.totalAssessments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Risk Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{report.summary.averageRiskScore}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">High Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{report.summary.highRiskVendors}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{report.summary.completedThisMonth}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="charts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="charts">Charts & Analytics</TabsTrigger>
          <TabsTrigger value="data">Data Tables</TabsTrigger>
          <TabsTrigger value="export">Export Data</TabsTrigger>
          <TabsTrigger value="import">Import Questions</TabsTrigger>
        </TabsList>

        {/* Charts Tab */}
        <TabsContent value="charts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risk Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Distribution</CardTitle>
                <CardDescription>Vendor distribution by risk level</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={report.riskDistribution}
                      dataKey="count"
                      nameKey="riskLevel"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={(entry) => `${entry.riskLevel}: ${entry.count}`}
                    >
                      {report.riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.riskLevel as keyof typeof COLORS]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Risk Percentage */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Level Breakdown</CardTitle>
                <CardDescription>Percentage distribution</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {report.riskDistribution.map((item) => (
                  <div key={item.riskLevel} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize font-medium">{item.riskLevel}</span>
                      <span>{Math.round(item.percentage)}%</span>
                    </div>
                    <Progress 
                      value={item.percentage} 
                      className="h-2"
                      style={{ 
                        // @ts-ignore
                        '--progress-color': COLORS[item.riskLevel as keyof typeof COLORS]
                      }}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Trends */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Assessment Trends</CardTitle>
                <CardDescription>Monthly assessment statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={report.trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="totalAssessments" stroke="#3b82f6" name="Total Assessments" />
                    <Line type="monotone" dataKey="averageRiskScore" stroke="#f59e0b" name="Avg Risk Score" />
                    <Line type="monotone" dataKey="highRiskCount" stroke="#ef4444" name="High Risk Count" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Data Tables Tab */}
        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vendor Summary</CardTitle>
              <CardDescription>All vendors with risk scores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Name</th>
                      <th className="text-left p-2">Industry</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-right p-2">Risk Score</th>
                      <th className="text-center p-2">Risk Level</th>
                      <th className="text-right p-2">Assessments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.vendors.slice(0, 10).map((vendor) => (
                      <tr key={vendor.id} className="border-b hover:bg-muted/50">
                        <td className="p-2 font-medium">{vendor.name}</td>
                        <td className="p-2 text-sm text-muted-foreground">{vendor.industry}</td>
                        <td className="p-2">
                          <Badge variant="outline" className="capitalize">{vendor.status}</Badge>
                        </td>
                        <td className="p-2 text-right">{vendor.riskScore}</td>
                        <td className="p-2 text-center">
                          <Badge 
                            style={{ 
                              backgroundColor: COLORS[vendor.riskLevel as keyof typeof COLORS] + '20',
                              color: COLORS[vendor.riskLevel as keyof typeof COLORS],
                              borderColor: COLORS[vendor.riskLevel as keyof typeof COLORS]
                            }}
                            className="capitalize"
                          >
                            {vendor.riskLevel}
                          </Badge>
                        </td>
                        <td className="p-2 text-right">{vendor.assessmentCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {report.vendors.length > 10 && (
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  Showing 10 of {report.vendors.length} vendors
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Export Tab */}
        <TabsContent value="export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Export Data</CardTitle>
              <CardDescription>Download your data in various formats</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="export-type">Data Type</Label>
                  <Select value={exportType} onValueChange={(value: any) => setExportType(value)}>
                    <SelectTrigger id="export-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vendors">Vendors</SelectItem>
                      <SelectItem value="assessments">Assessments</SelectItem>
                      <SelectItem value="questions">Questions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="export-format">Format</Label>
                  <Select value={exportFormat} onValueChange={(value: any) => setExportFormat(value)}>
                    <SelectTrigger id="export-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="json">JSON</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={handleExport} className="w-full">
                <FileDown className="w-4 h-4 mr-2" />
                Export {exportType} as {exportFormat.toUpperCase()}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Import Tab */}
        <TabsContent value="import" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Import Questions from CSV</CardTitle>
              <CardDescription>Upload a CSV file to bulk import questions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <FileText className="h-4 w-4" />
                <AlertDescription>
                  Download the CSV template first to ensure proper formatting. The template includes example questions and required columns.
                </AlertDescription>
              </Alert>

              <Button variant="outline" onClick={handleDownloadTemplate} className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Download CSV Template
              </Button>

              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-4">
                  Select a CSV file to import questions
                </p>
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={importing}
                >
                  {importing ? 'Importing...' : 'Select CSV File'}
                </Button>
              </div>

              {importResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-success" />
                          <div>
                            <p className="text-2xl font-bold">{importResult.success}</p>
                            <p className="text-sm text-muted-foreground">Imported</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-destructive" />
                          <div>
                            <p className="text-2xl font-bold">{importResult.failed}</p>
                            <p className="text-sm text-muted-foreground">Failed</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {importResult.errors.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Import Errors</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {importResult.errors.map((error, index) => (
                            <div key={index} className="text-sm p-2 bg-destructive/10 rounded">
                              <span className="font-medium">Row {error.row}:</span> {error.error}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
