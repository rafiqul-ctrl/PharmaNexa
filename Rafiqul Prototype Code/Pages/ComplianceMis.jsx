import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, FileCheck, FileText, History, Building2, Clock, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import DeviationList from "../components/compliance/DeviationList";
import CAPAWorkflow from "../components/compliance/CAPAWorkflow";
import DocumentRegister from "../components/compliance/DocumentRegister";
import AuditTrail from "../components/compliance/AuditTrail";
import AuditReadinessScore from "../components/compliance/AuditReadinessScore";

export default function ComplianceMIS() {
  const queryClient = useQueryClient();
  const [selectedFacility, setSelectedFacility] = useState("all");
  const [deviationDialog, setDeviationDialog] = useState(false);
  const [capaDialog, setCapaDialog] = useState(false);
  const [documentDialog, setDocumentDialog] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [newDeviation, setNewDeviation] = useState({
    deviation_id: "",
    facility_id: "",
    type: "process",
    severity: "minor",
    description: "",
    status: "open"
  });
  const [newCapa, setNewCapa] = useState({
    capa_id: "",
    facility_id: "",
    title: "",
    type: "corrective",
    priority: "medium",
    description: "",
    status: "created"
  });

  const { data: facilities = [] } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => base44.entities.Facility.list()
  });

  const { data: deviations = [], isLoading: loadingDeviations } = useQuery({
    queryKey: ['deviations'],
    queryFn: () => base44.entities.Deviation.list()
  });

  const { data: capas = [], isLoading: loadingCapas } = useQuery({
    queryKey: ['capas'],
    queryFn: () => base44.entities.CAPA.list()
  });

  const { data: documents = [], isLoading: loadingDocuments } = useQuery({
    queryKey: ['documents'],
    queryFn: () => base44.entities.Document.list()
  });

  const { data: auditLogs = [], isLoading: loadingAudit } = useQuery({
    queryKey: ['auditLogs'],
    queryFn: () => base44.entities.AuditLog.list('-created_date', 50)
  });

  const createDeviationMutation = useMutation({
    mutationFn: (data) => base44.entities.Deviation.create(data),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['deviations'] });
      await base44.entities.AuditLog.create({
        entity_type: "Deviation",
        entity_id: newDeviation.deviation_id,
        action: "create",
        user_name: "System User",
        user_role: "Quality Manager",
        details: `Created deviation ${newDeviation.deviation_id}: ${newDeviation.description.substring(0, 50)}...`
      });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
      setDeviationDialog(false);
      setNewDeviation({
        deviation_id: "",
        facility_id: "",
        type: "process",
        severity: "minor",
        description: "",
        status: "open"
      });
    }
  });

  const createCapaMutation = useMutation({
    mutationFn: (data) => base44.entities.CAPA.create(data),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ['capas'] });
      await base44.entities.AuditLog.create({
        entity_type: "CAPA",
        entity_id: newCapa.capa_id,
        action: "create",
        user_name: "System User",
        user_role: "Quality Manager",
        details: `Created CAPA ${newCapa.capa_id}: ${newCapa.title}`
      });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
      setCapaDialog(false);
      setNewCapa({
        capa_id: "",
        facility_id: "",
        title: "",
        type: "corrective",
        priority: "medium",
        description: "",
        status: "created"
      });
    }
  });

  const updateCapaStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.CAPA.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['capas'] });
    }
  });

  // Filter data by facility
  const filteredDeviations = selectedFacility === "all" 
    ? deviations 
    : deviations.filter(d => d.facility_id === selectedFacility);
  const filteredCapas = selectedFacility === "all"
    ? capas
    : capas.filter(c => c.facility_id === selectedFacility);
  const filteredDocuments = selectedFacility === "all"
    ? documents
    : documents.filter(d => d.facility_id === selectedFacility);
  const filteredAuditLogs = selectedFacility === "all"
    ? auditLogs
    : auditLogs.filter(l => l.facility_id === selectedFacility);

  // Calculate audit readiness score
  const overdueCapas = filteredCapas.filter(c => {
    if (c.status === 'closed') return false;
    if (!c.due_date) return false;
    return new Date(c.due_date) < new Date();
  }).length;
  const unresolvedDeviations = filteredDeviations.filter(d => d.status === 'open').length;
  const missingDocuments = filteredDocuments.filter(d => d.status === 'expired' || d.status === 'draft').length;
  const repeatDeviations = Math.floor(filteredDeviations.length * 0.1); // Simulated

  const closedDeviations = filteredDeviations.filter(d => d.status === 'closed').length;
  const closedCapas = filteredCapas.filter(c => c.status === 'closed').length;

  const auditScore = Math.max(0, 100 - (overdueCapas * 5) - (unresolvedDeviations * 3) - (missingDocuments * 4) - (repeatDeviations * 6));

  const isLoading = loadingDeviations || loadingCapas || loadingDocuments || loadingAudit;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
              Prototype
            </Badge>
            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
              Audit-Ready Workflow
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Compliance Management Information System</h1>
          <p className="text-slate-500 mt-1">Deviation tracking, CAPA management, and audit trail</p>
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

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
          <Skeleton className="h-96" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="deviations" className="space-y-4">
              <TabsList className="bg-slate-100">
                <TabsTrigger value="deviations" className="gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Deviations
                </TabsTrigger>
                <TabsTrigger value="capa" className="gap-2">
                  <FileCheck className="w-4 h-4" />
                  CAPA
                </TabsTrigger>
                <TabsTrigger value="documents" className="gap-2">
                  <FileText className="w-4 h-4" />
                  Documents
                </TabsTrigger>
                <TabsTrigger value="audit" className="gap-2">
                  <History className="w-4 h-4" />
                  Audit Trail
                </TabsTrigger>
              </TabsList>

              <TabsContent value="deviations">
                <DeviationList 
                  deviations={filteredDeviations}
                  onView={(d) => setViewItem(d)}
                  onCreate={() => setDeviationDialog(true)}
                />
              </TabsContent>

              <TabsContent value="capa">
                <CAPAWorkflow 
                  capas={filteredCapas}
                  onView={(c) => setViewItem(c)}
                  onCreate={() => setCapaDialog(true)}
                  onStatusUpdate={(id, status) => updateCapaStatusMutation.mutate({ id, status })}
                />
              </TabsContent>

              <TabsContent value="documents">
                <DocumentRegister 
                  documents={filteredDocuments}
                  onView={(d) => setViewItem(d)}
                  onCreate={() => setDocumentDialog(true)}
                />
              </TabsContent>

              <TabsContent value="audit">
                <AuditTrail logs={filteredAuditLogs} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Audit Readiness */}
          <div>
            <AuditReadinessScore 
              score={auditScore}
              overdueCapas={overdueCapas}
              unresolvedDeviations={unresolvedDeviations}
              missingDocuments={missingDocuments}
              repeatDeviations={repeatDeviations}
            />
          </div>
        </div>
      )}

      {/* New Deviation Dialog */}
      <Dialog open={deviationDialog} onOpenChange={setDeviationDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Deviation</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Deviation ID</Label>
                <Input 
                  placeholder="DEV-001"
                  value={newDeviation.deviation_id}
                  onChange={(e) => setNewDeviation({...newDeviation, deviation_id: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Facility</Label>
                <Select 
                  value={newDeviation.facility_id} 
                  onValueChange={(v) => setNewDeviation({...newDeviation, facility_id: v})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {facilities.map(f => (
                      <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select 
                  value={newDeviation.type} 
                  onValueChange={(v) => setNewDeviation({...newDeviation, type: v})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="process">Process</SelectItem>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="material">Material</SelectItem>
                    <SelectItem value="environmental">Environmental</SelectItem>
                    <SelectItem value="documentation">Documentation</SelectItem>
                    <SelectItem value="quality">Quality</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Severity</Label>
                <Select 
                  value={newDeviation.severity} 
                  onValueChange={(v) => setNewDeviation({...newDeviation, severity: v})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="minor">Minor</SelectItem>
                    <SelectItem value="major">Major</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea 
                placeholder="Describe the deviation..."
                value={newDeviation.description}
                onChange={(e) => setNewDeviation({...newDeviation, description: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeviationDialog(false)}>Cancel</Button>
            <Button onClick={() => createDeviationMutation.mutate(newDeviation)}>
              Create Deviation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New CAPA Dialog */}
      <Dialog open={capaDialog} onOpenChange={setCapaDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New CAPA</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>CAPA ID</Label>
                <Input 
                  placeholder="CAPA-001"
                  value={newCapa.capa_id}
                  onChange={(e) => setNewCapa({...newCapa, capa_id: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Facility</Label>
                <Select 
                  value={newCapa.facility_id} 
                  onValueChange={(v) => setNewCapa({...newCapa, facility_id: v})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {facilities.map(f => (
                      <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input 
                placeholder="CAPA title"
                value={newCapa.title}
                onChange={(e) => setNewCapa({...newCapa, title: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select 
                  value={newCapa.type} 
                  onValueChange={(v) => setNewCapa({...newCapa, type: v})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="corrective">Corrective</SelectItem>
                    <SelectItem value="preventive">Preventive</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select 
                  value={newCapa.priority} 
                  onValueChange={(v) => setNewCapa({...newCapa, priority: v})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea 
                placeholder="Describe the corrective/preventive action..."
                value={newCapa.description}
                onChange={(e) => setNewCapa({...newCapa, description: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCapaDialog(false)}>Cancel</Button>
            <Button onClick={() => createCapaMutation.mutate(newCapa)}>
              Create CAPA
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Compliance Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Deviation Closure Rate</span>
              <AlertCircle className="w-4 h-4 text-blue-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {filteredDeviations.length > 0 ? Math.round((closedDeviations / filteredDeviations.length) * 100) : 0}%
            </p>
            <div className="mt-2">
              <Progress value={filteredDeviations.length > 0 ? (closedDeviations / filteredDeviations.length) * 100 : 0} className="h-1.5" />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {closedDeviations} of {filteredDeviations.length} closed
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">CAPA Effectiveness</span>
              <FileCheck className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-3xl font-bold text-emerald-600">
              {filteredCapas.filter(c => c.effectiveness_verified).length}
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Verified effective out of {closedCapas} closed
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Avg CAPA Duration</span>
              <Clock className="w-4 h-4 text-purple-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900">18.5</p>
            <p className="text-xs text-slate-500 mt-2">Days from creation to closure</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">Critical Deviations</span>
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
            <p className="text-3xl font-bold text-red-600">
              {filteredDeviations.filter(d => d.severity === 'critical').length}
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Requiring immediate review
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold">Deviation Trend (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[
                  { date: 'Week 1', opened: 2, closed: 1 },
                  { date: 'Week 2', opened: 3, closed: 2 },
                  { date: 'Week 3', opened: 1, closed: 3 },
                  { date: 'Week 4', opened: 4, closed: 2 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Line type="monotone" dataKey="opened" stroke="#ef4444" strokeWidth={2} name="Opened" />
                  <Line type="monotone" dataKey="closed" stroke="#22c55e" strokeWidth={2} name="Closed" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-4 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full" />
                <span className="text-xs text-slate-600">Opened</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                <span className="text-xs text-slate-600">Closed</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold">CAPA Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { status: 'Created', count: filteredCapas.filter(c => c.status === 'created').length, color: 'bg-slate-500' },
                { status: 'Assigned', count: filteredCapas.filter(c => c.status === 'assigned').length, color: 'bg-blue-500' },
                { status: 'Investigation', count: filteredCapas.filter(c => c.status === 'investigation').length, color: 'bg-purple-500' },
                { status: 'Action', count: filteredCapas.filter(c => c.status === 'action').length, color: 'bg-amber-500' },
                { status: 'Verification', count: filteredCapas.filter(c => c.status === 'verification').length, color: 'bg-orange-500' },
                { status: 'Closed', count: filteredCapas.filter(c => c.status === 'closed').length, color: 'bg-emerald-500' }
              ].map((item) => (
                <div key={item.status} className="flex items-center gap-3">
                  <div className="w-32 text-sm text-slate-600">{item.status}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-8 bg-slate-100 rounded-lg overflow-hidden">
                        <div 
                          className={`h-full ${item.color} transition-all duration-500 flex items-center justify-center text-white text-xs font-medium`}
                          style={{ width: `${filteredCapas.length > 0 ? (item.count / filteredCapas.length) * 100 : 0}%` }}
                        >
                          {item.count > 0 && item.count}
                        </div>
                      </div>
                      <span className="text-sm text-slate-500 w-12 text-right">
                        {filteredCapas.length > 0 ? Math.round((item.count / filteredCapas.length) * 100) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Items Alert */}
      {overdueCapas > 0 && (
        <Card className="border-0 shadow-lg bg-red-50 border-red-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-red-100">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-red-900 mb-2">Overdue CAPAs Require Attention</h3>
                <p className="text-sm text-red-700 mb-3">
                  {overdueCapas} CAPA{overdueCapas > 1 ? 's are' : ' is'} past due date and require immediate action to maintain compliance posture.
                </p>
                <div className="flex gap-2">
                  <Badge className="bg-red-600 text-white">High Priority</Badge>
                  <Badge className="bg-white text-red-700 border-red-200">-{overdueCapas * 5} Audit Points</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Document Status Summary */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            Document Control Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { status: 'Approved', count: filteredDocuments.filter(d => d.status === 'approved').length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { status: 'Under Review', count: filteredDocuments.filter(d => d.status === 'under_review').length, color: 'text-blue-600', bg: 'bg-blue-50' },
              { status: 'Draft', count: filteredDocuments.filter(d => d.status === 'draft').length, color: 'text-slate-600', bg: 'bg-slate-50' },
              { status: 'Expired', count: filteredDocuments.filter(d => d.status === 'expired').length, color: 'text-red-600', bg: 'bg-red-50' },
              { status: 'Superseded', count: filteredDocuments.filter(d => d.status === 'superseded').length, color: 'text-purple-600', bg: 'bg-purple-50' }
            ].map((item) => (
              <div key={item.status} className={`p-4 rounded-lg ${item.bg}`}>
                <p className="text-xs text-slate-500 mb-1">{item.status}</p>
                <p className={`text-2xl font-bold ${item.color}`}>{item.count}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <div className="text-center py-4 border-t border-slate-200">
        <p className="text-xs text-slate-400">
          PharmaNexa PCSRI Alpha Prototype — Audit-Ready Workflow Demonstration — Not for Production Use
        </p>
      </div>
    </div>
  );
}