import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  AlertTriangle, 
  FileCheck, 
  Package, 
  TrendingDown,
  Globe,
  Activity,
  TrendingUp,
  Clock,
  CheckCircle,
  BarChart3
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";

import MetricCard from "../components/dashboard/MetricCard";
import FacilityCard from "../components/dashboard/FacilityCard";
import RiskTable from "../components/dashboard/RiskTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Dashboard() {
  const { data: facilities = [], isLoading: loadingFacilities } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => base44.entities.Facility.list()
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list()
  });

  const { data: deviations = [], isLoading: loadingDeviations } = useQuery({
    queryKey: ['deviations'],
    queryFn: () => base44.entities.Deviation.list()
  });

  const { data: capas = [], isLoading: loadingCapas } = useQuery({
    queryKey: ['capas'],
    queryFn: () => base44.entities.CAPA.list()
  });

  const isLoading = loadingFacilities || loadingProducts || loadingDeviations || loadingCapas;

  // Calculate aggregate metrics
  const totalOpenDeviations = deviations.filter(d => d.status !== 'closed').length;
  const totalOpenCapas = capas.filter(c => c.status !== 'closed').length;
  const avgComplianceScore = facilities.length > 0 
    ? Math.round(facilities.reduce((sum, f) => sum + (f.compliance_score || 0), 0) / facilities.length)
    : 0;
  const atRiskProducts = products.filter(p => p.shortage_risk === 'high' || p.shortage_risk === 'critical');
  const avgDaysToStockout = atRiskProducts.length > 0
    ? Math.round(atRiskProducts.reduce((sum, p) => sum + (p.days_to_stockout || 0), 0) / atRiskProducts.length)
    : 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
              Prototype
            </Badge>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Multi-Facility View
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Multi-Facility Compliance & Risk Overview</h1>
          <p className="text-slate-500 mt-1">National-scale pharmaceutical manufacturing intelligence</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100">
          <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
          <span className="text-sm text-slate-600">Live Data Feed</span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Facilities"
          value={facilities.length}
          subtitle="Active manufacturing sites"
          icon={Building2}
          colorClass="from-blue-500 to-cyan-500"
          iconBg="bg-blue-50"
          trend="stable"
          trendValue="Operational"
        />
        <MetricCard
          title="Avg Compliance Score"
          value={`${avgComplianceScore}%`}
          subtitle="Across all facilities"
          icon={FileCheck}
          colorClass={avgComplianceScore >= 85 ? "from-emerald-500 to-teal-500" : "from-amber-500 to-orange-500"}
          iconBg={avgComplianceScore >= 85 ? "bg-emerald-50" : "bg-amber-50"}
          trend={avgComplianceScore >= 85 ? "up" : "down"}
          trendValue={avgComplianceScore >= 85 ? "On Target" : "Needs Attention"}
        />
        <MetricCard
          title="Open Deviations"
          value={totalOpenDeviations}
          subtitle={`${capas.filter(c => c.status !== 'closed').length} CAPAs in progress`}
          icon={AlertTriangle}
          colorClass="from-red-500 to-rose-500"
          iconBg="bg-red-50"
          trend={totalOpenDeviations > 5 ? "down" : "up"}
          trendValue={`${totalOpenCapas} pending actions`}
        />
        <MetricCard
          title="At-Risk SKUs"
          value={atRiskProducts.length}
          subtitle={avgDaysToStockout > 0 ? `Avg ${avgDaysToStockout} days to stockout` : "No critical risks"}
          icon={Package}
          colorClass="from-amber-500 to-orange-500"
          iconBg="bg-amber-50"
          trend={atRiskProducts.length > 0 ? "down" : "up"}
          trendValue={atRiskProducts.length > 0 ? "Monitoring required" : "Stable supply"}
        />
      </div>

      {/* National Impact Indicators */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold">National Impact Indicators</h3>
          <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">Simulated</Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-white/10">
            <p className="text-xs text-slate-300">Total Production Capacity</p>
            <p className="text-2xl font-bold">2.4M</p>
            <p className="text-xs text-slate-400">units/month</p>
          </div>
          <div className="p-3 rounded-lg bg-white/10">
            <p className="text-xs text-slate-300">At-Risk Volume</p>
            <p className="text-2xl font-bold text-amber-400">340K</p>
            <p className="text-xs text-slate-400">units affected</p>
          </div>
          <div className="p-3 rounded-lg bg-white/10">
            <p className="text-xs text-slate-300">Markets Covered</p>
            <p className="text-2xl font-bold">48</p>
            <p className="text-xs text-slate-400">U.S. states</p>
          </div>
          <div className="p-3 rounded-lg bg-white/10">
            <p className="text-xs text-slate-300">Shortage Prevention</p>
            <p className="text-2xl font-bold text-emerald-400">94%</p>
            <p className="text-xs text-slate-400">early warning accuracy</p>
          </div>
        </div>
      </div>

      {/* Facilities Grid */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Facility Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {facilities.map(facility => (
            <FacilityCard key={facility.id} facility={facility} />
          ))}
        </div>
      </div>

      {/* Compliance Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-blue-500" />
              30-Day Compliance Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[
                  { day: 'Day 1', score: 87 },
                  { day: 'Day 5', score: 89 },
                  { day: 'Day 10', score: 86 },
                  { day: 'Day 15', score: 88 },
                  { day: 'Day 20', score: 90 },
                  { day: 'Day 25', score: 89 },
                  { day: 'Day 30', score: avgComplianceScore }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <YAxis domain={[70, 100]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', r: 4 }}
                    name="Compliance Score"
                  />
                  <ReferenceLine y={85} stroke="#22c55e" strokeDasharray="5 5" label="Target" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-4 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full" />
                <span className="text-xs text-slate-600">Actual Score</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-1 bg-emerald-500" />
                <span className="text-xs text-slate-600">Target (85%)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              Deviation Distribution by Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { type: 'Process', count: deviations.filter(d => d.type === 'process').length },
                  { type: 'Equipment', count: deviations.filter(d => d.type === 'equipment').length },
                  { type: 'Material', count: deviations.filter(d => d.type === 'material').length },
                  { type: 'Environmental', count: deviations.filter(d => d.type === 'environmental').length },
                  { type: 'Quality', count: deviations.filter(d => d.type === 'quality').length },
                  { type: 'Documentation', count: deviations.filter(d => d.type === 'documentation').length }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="type" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Facility Metrics */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-slate-500" />
            Facility Performance Matrix
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100">
                  <TableHead className="text-xs font-semibold text-slate-500">Facility</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Compliance</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Audit Ready</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Deviations</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">CAPAs</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Last Inspection</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {facilities.map((facility) => (
                  <TableRow key={facility.id} className="border-slate-100 hover:bg-slate-50">
                    <TableCell>
                      <div>
                        <p className="font-medium text-slate-900">{facility.name}</p>
                        <p className="text-xs text-slate-500">{facility.location}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16">
                          <Progress value={facility.compliance_score} className="h-2" />
                        </div>
                        <span className={`font-semibold ${facility.compliance_score >= 85 ? 'text-emerald-600' : facility.compliance_score >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                          {facility.compliance_score}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-slate-700">{facility.audit_readiness_score}%</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={facility.open_deviations > 5 ? "bg-red-50 text-red-700" : "bg-slate-50"}>
                        {facility.open_deviations} open
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={facility.open_capas > 3 ? "bg-amber-50 text-amber-700" : "bg-slate-50"}>
                        {facility.open_capas} open
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        facility.status === 'operational' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50'
                      }>
                        {facility.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {facility.last_inspection_date ? format(new Date(facility.last_inspection_date), 'MMM d, yyyy') : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* At-Risk Products */}
      <RiskTable products={products} title="Top At-Risk SKUs (National)" />

      {/* CAPA Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 mb-1">Active CAPAs</p>
                <p className="text-3xl font-bold text-slate-900">{capas.filter(c => c.status !== 'closed').length}</p>
                <p className="text-xs text-slate-500 mt-1">Across all facilities</p>
              </div>
              <div className="p-3 rounded-xl bg-purple-50">
                <FileCheck className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Investigation: {capas.filter(c => c.status === 'investigation').length}</span>
                <span className="text-slate-500">Action: {capas.filter(c => c.status === 'action').length}</span>
                <span className="text-slate-500">Verification: {capas.filter(c => c.status === 'verification').length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 mb-1">Closed This Month</p>
                <p className="text-3xl font-bold text-emerald-600">{capas.filter(c => c.status === 'closed').length}</p>
                <p className="text-xs text-slate-500 mt-1">Resolution rate: 87%</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50">
                <CheckCircle className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-emerald-600 font-medium">↑ 12% vs last month</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 mb-1">Critical Priority</p>
                <p className="text-3xl font-bold text-red-600">{capas.filter(c => c.priority === 'critical').length}</p>
                <p className="text-xs text-slate-500 mt-1">Requires immediate action</p>
              </div>
              <div className="p-3 rounded-xl bg-red-50">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="text-xs text-slate-600">Avg resolution: 8.5 days</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer Note */}
      <div className="text-center py-4 border-t border-slate-200">
        <p className="text-xs text-slate-400">
          PharmaNexa PCSRI Alpha Prototype — Demonstration Data Only — Not for Production Use
        </p>
      </div>
    </div>
  );
}