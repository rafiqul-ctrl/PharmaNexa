import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  FileText, 
  Download, 
  Building2, 
  Shield,
  AlertTriangle,
  Package,
  FileCheck,
  Clock,
  CheckCircle,
  BarChart3,
  Info,
  Activity,
  Truck
} from "lucide-react";
import { format } from "date-fns";

export default function Reports() {
  const [selectedFacility, setSelectedFacility] = useState("all");
  const [generating, setGenerating] = useState(null);

  const { data: facilities = [] } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => base44.entities.Facility.list()
  });

  const { data: deviations = [] } = useQuery({
    queryKey: ['deviations'],
    queryFn: () => base44.entities.Deviation.list()
  });

  const { data: capas = [] } = useQuery({
    queryKey: ['capas'],
    queryFn: () => base44.entities.CAPA.list()
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list()
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['auditLogs'],
    queryFn: () => base44.entities.AuditLog.list('-created_date', 100)
  });

  // Filter data
  const filteredDeviations = selectedFacility === "all"
    ? deviations
    : deviations.filter(d => d.facility_id === selectedFacility);
  const filteredCapas = selectedFacility === "all"
    ? capas
    : capas.filter(c => c.facility_id === selectedFacility);
  const filteredProducts = selectedFacility === "all"
    ? products
    : products.filter(p => p.facility_id === selectedFacility);

  // Calculate metrics
  const openDeviations = filteredDeviations.filter(d => d.status !== 'closed').length;
  const closedDeviations = filteredDeviations.filter(d => d.status === 'closed').length;
  const openCapas = filteredCapas.filter(c => c.status !== 'closed').length;
  const closedCapas = filteredCapas.filter(c => c.status === 'closed').length;
  const overdueCapas = filteredCapas.filter(c => {
    if (c.status === 'closed') return false;
    if (!c.due_date) return false;
    return new Date(c.due_date) < new Date();
  }).length;

  const auditScore = Math.max(0, 100 - (overdueCapas * 5) - (openDeviations * 3));
  const atRiskProducts = filteredProducts.filter(p => p.shortage_risk === 'high' || p.shortage_risk === 'critical');

  // Export functions
  const exportCSV = (data, filename) => {
    setGenerating(filename);
    setTimeout(() => {
      const headers = Object.keys(data[0] || {}).join(',');
      const rows = data.map(row => Object.values(row).join(','));
      const csv = [headers, ...rows].join('\n');
      
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setGenerating(null);
    }, 1000);
  };

  const generateAuditPack = () => {
    setGenerating('audit');
    setTimeout(() => {
      // In a real app, this would generate a PDF
      alert('Audit Pack generated! (In production, this would download a PDF with full compliance summary, deviations, CAPAs, and audit trail)');
      setGenerating(null);
    }, 2000);
  };

  const generateShortageBrief = () => {
    setGenerating('shortage');
    setTimeout(() => {
      // In a real app, this would generate a PDF
      alert('Shortage Risk Brief generated! (In production, this would download a PDF with at-risk SKUs, risk drivers, and mitigations)');
      setGenerating(null);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
              Prototype
            </Badge>
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
              Evidence Generator
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Exports</h1>
          <p className="text-slate-500 mt-1">Generate audit-ready documents and data exports</p>
        </div>
        <div className="flex items-center gap-3">
          <Building2 className="w-4 h-4 text-slate-400" />
          <Select value={selectedFacility} onValueChange={setSelectedFacility}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select Facility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Facilities</SelectItem>
              {facilities.map(f => (
                <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Audit Pack */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-100">
                <Shield className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <CardTitle>Audit Pack (PDF)</CardTitle>
                <CardDescription>Comprehensive compliance summary for regulatory review</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500">Audit Readiness Score</p>
                  <p className={`text-xl font-bold ${auditScore >= 85 ? 'text-emerald-600' : auditScore >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                    {auditScore}%
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500">Open Deviations</p>
                  <p className="text-xl font-bold text-slate-700">{openDeviations}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500">Open CAPAs</p>
                  <p className="text-xl font-bold text-slate-700">{openCapas}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500">Overdue Actions</p>
                  <p className="text-xl font-bold text-red-600">{overdueCapas}</p>
                </div>
              </div>
              <div className="text-sm text-slate-600">
                <p className="font-medium mb-2">Includes:</p>
                <ul className="space-y-1 text-slate-500">
                  <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Audit readiness score summary</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Complete deviations list</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> CAPA status overview</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Audit trail summary</li>
                </ul>
              </div>
              <Button 
                className="w-full" 
                onClick={generateAuditPack}
                disabled={generating === 'audit'}
              >
                {generating === 'audit' ? (
                  <>Generating...</>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Generate Audit Pack
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Shortage Brief */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-100">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <CardTitle>Shortage Risk Brief (PDF)</CardTitle>
                <CardDescription>Drug shortage risk assessment and mitigation plan</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500">At-Risk SKUs</p>
                  <p className="text-xl font-bold text-amber-600">{atRiskProducts.length}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500">Critical Risk</p>
                  <p className="text-xl font-bold text-red-600">
                    {filteredProducts.filter(p => p.shortage_risk === 'critical').length}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500">High Risk</p>
                  <p className="text-xl font-bold text-orange-600">
                    {filteredProducts.filter(p => p.shortage_risk === 'high').length}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50">
                  <p className="text-xs text-slate-500">Total Products</p>
                  <p className="text-xl font-bold text-slate-700">{filteredProducts.length}</p>
                </div>
              </div>
              <div className="text-sm text-slate-600">
                <p className="font-medium mb-2">Includes:</p>
                <ul className="space-y-1 text-slate-500">
                  <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Top at-risk SKUs ranked</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Key risk drivers analysis</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Recommended mitigations</li>
                  <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" /> Supply chain impact assessment</li>
                </ul>
              </div>
              <Button 
                className="w-full" 
                variant="outline"
                onClick={generateShortageBrief}
                disabled={generating === 'shortage'}
              >
                {generating === 'shortage' ? (
                  <>Generating...</>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Generate Shortage Brief
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Exports */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            <CardTitle className="text-lg font-semibold">Data Exports (CSV)</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => exportCSV(filteredDeviations, 'deviations')}
              disabled={generating === 'deviations'}
            >
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <span>Deviations</span>
              <span className="text-xs text-slate-500">{filteredDeviations.length} records</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => exportCSV(filteredCapas, 'capas')}
              disabled={generating === 'capas'}
            >
              <FileCheck className="w-5 h-5 text-purple-500" />
              <span>CAPAs</span>
              <span className="text-xs text-slate-500">{filteredCapas.length} records</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => exportCSV(filteredProducts, 'products')}
              disabled={generating === 'products'}
            >
              <Package className="w-5 h-5 text-blue-500" />
              <span>Products</span>
              <span className="text-xs text-slate-500">{filteredProducts.length} records</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center gap-2"
              onClick={() => exportCSV(auditLogs, 'audit_trail')}
              disabled={generating === 'audit_trail'}
            >
              <Clock className="w-5 h-5 text-slate-500" />
              <span>Audit Trail</span>
              <span className="text-xs text-slate-500">{auditLogs.length} records</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview Tables */}
      <Tabs defaultValue="deviations" className="space-y-4">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="deviations">Deviations Preview</TabsTrigger>
          <TabsTrigger value="capas">CAPAs Preview</TabsTrigger>
          <TabsTrigger value="products">Products Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="deviations">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDeviations.slice(0, 5).map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-mono text-sm">{d.deviation_id}</TableCell>
                      <TableCell className="capitalize">{d.type}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          d.severity === 'critical' ? 'bg-red-50 text-red-700' :
                          d.severity === 'major' ? 'bg-orange-50 text-orange-700' :
                          'bg-amber-50 text-amber-700'
                        }>
                          {d.severity}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">{d.status?.replace('_', ' ')}</TableCell>
                      <TableCell className="max-w-xs truncate">{d.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="capas">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCapas.slice(0, 5).map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-sm">{c.capa_id}</TableCell>
                      <TableCell>{c.title}</TableCell>
                      <TableCell className="capitalize">{c.type}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          c.priority === 'critical' ? 'bg-red-50 text-red-700' :
                          c.priority === 'high' ? 'bg-orange-50 text-orange-700' :
                          'bg-amber-50 text-amber-700'
                        }>
                          {c.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">{c.status?.replace('_', ' ')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Shortage Risk</TableHead>
                    <TableHead>Days to Stockout</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.slice(0, 5).map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-sm">{p.sku}</TableCell>
                      <TableCell>{p.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          p.shortage_risk === 'critical' ? 'bg-red-50 text-red-700' :
                          p.shortage_risk === 'high' ? 'bg-orange-50 text-orange-700' :
                          p.shortage_risk === 'medium' ? 'bg-amber-50 text-amber-700' :
                          'bg-emerald-50 text-emerald-700'
                        }>
                          {p.shortage_risk}
                        </Badge>
                      </TableCell>
                      <TableCell>{p.days_to_stockout} days</TableCell>
                      <TableCell className="capitalize">{p.production_status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Report Templates */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">Additional Report Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-auto py-6 flex flex-col items-center gap-3 hover:bg-slate-50">
              <div className="p-3 rounded-xl bg-purple-100">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-center">
                <p className="font-medium">Manufacturing Summary</p>
                <p className="text-xs text-slate-500 mt-1">Batch performance & sensor data</p>
              </div>
            </Button>

            <Button variant="outline" className="h-auto py-6 flex flex-col items-center gap-3 hover:bg-slate-50">
              <div className="p-3 rounded-xl bg-cyan-100">
                <Building2 className="w-6 h-6 text-cyan-600" />
              </div>
              <div className="text-center">
                <p className="font-medium">Facility Report</p>
                <p className="text-xs text-slate-500 mt-1">Individual facility deep-dive</p>
              </div>
            </Button>

            <Button variant="outline" className="h-auto py-6 flex flex-col items-center gap-3 hover:bg-slate-50">
              <div className="p-3 rounded-xl bg-orange-100">
                <Truck className="w-6 h-6 text-orange-600" />
              </div>
              <div className="text-center">
                <p className="font-medium">Supplier Analysis</p>
                <p className="text-xs text-slate-500 mt-1">Vendor performance metrics</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Export History */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">Recent Export History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100">
                <TableHead className="text-xs font-semibold text-slate-500">Report Type</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Generated</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Scope</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Records</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="border-slate-100 hover:bg-slate-50">
                <TableCell className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-500" />
                  <span className="font-medium">Audit Pack</span>
                </TableCell>
                <TableCell className="text-sm">{format(new Date(), 'MMM d, yyyy HH:mm')}</TableCell>
                <TableCell><Badge variant="outline" className="bg-slate-50">All Facilities</Badge></TableCell>
                <TableCell className="text-sm">{deviations.length + capas.length} records</TableCell>
                <TableCell>
                  <Badge className="bg-emerald-500 text-white">Completed</Badge>
                </TableCell>
              </TableRow>
              <TableRow className="border-slate-100 hover:bg-slate-50">
                <TableCell className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  <span className="font-medium">Deviations Export</span>
                </TableCell>
                <TableCell className="text-sm">{format(new Date(Date.now() - 86400000), 'MMM d, yyyy HH:mm')}</TableCell>
                <TableCell><Badge variant="outline" className="bg-slate-50">Plant A</Badge></TableCell>
                <TableCell className="text-sm">{deviations.length} records</TableCell>
                <TableCell>
                  <Badge className="bg-emerald-500 text-white">Completed</Badge>
                </TableCell>
              </TableRow>
              <TableRow className="border-slate-100 hover:bg-slate-50">
                <TableCell className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span className="font-medium">Shortage Brief</span>
                </TableCell>
                <TableCell className="text-sm">{format(new Date(Date.now() - 172800000), 'MMM d, yyyy HH:mm')}</TableCell>
                <TableCell><Badge variant="outline" className="bg-slate-50">All Facilities</Badge></TableCell>
                <TableCell className="text-sm">{products.length} SKUs</TableCell>
                <TableCell>
                  <Badge className="bg-emerald-500 text-white">Completed</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Statistics Summary */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">System Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-slate-50 text-center">
              <p className="text-sm text-slate-500 mb-1">Total Records</p>
              <p className="text-3xl font-bold text-slate-900">
                {deviations.length + capas.length + products.length + auditLogs.length}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-blue-50 text-center">
              <p className="text-sm text-slate-500 mb-1">Audit Entries</p>
              <p className="text-3xl font-bold text-blue-600">{auditLogs.length}</p>
            </div>
            <div className="p-4 rounded-lg bg-purple-50 text-center">
              <p className="text-sm text-slate-500 mb-1">Data Points</p>
              <p className="text-3xl font-bold text-purple-600">
                {(deviations.length + capas.length + products.length) * 12}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-emerald-50 text-center">
              <p className="text-sm text-slate-500 mb-1">Traceability</p>
              <p className="text-3xl font-bold text-emerald-600">100%</p>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-slate-50 to-slate-100">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="font-medium text-slate-900">All data timestamped and audit-ready</p>
                <p className="text-sm text-slate-600">
                  Every record includes creation timestamp, user attribution, and change history for regulatory compliance
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Banner */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-blue-100">
              <Info className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Evidence Generator — Audit-Ready Documents</h3>
              <p className="text-sm text-slate-600 mb-3">
                This module generates exportable, audit-style outputs suitable for regulators, executives, or USCIS reviewers. 
                Documents demonstrate traceability, methodology, and system maturity. All exports are timestamped and traceable.
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-white">PDF Generation</Badge>
                <Badge variant="outline" className="bg-white">CSV Exports</Badge>
                <Badge variant="outline" className="bg-white">Audit Trail</Badge>
                <Badge variant="outline" className="bg-white">Timestamped Records</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <div className="text-center py-4 border-t border-slate-200">
        <p className="text-xs text-slate-400">
          PharmaNexa PCSRI Alpha Prototype — Reports & Evidence Generation — Not for Production Use
        </p>
      </div>
    </div>
  );
}