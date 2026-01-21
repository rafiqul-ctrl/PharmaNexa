import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Activity, 
  Building2, 
  Play, 
  Pause, 
  RefreshCw,
  AlertTriangle,
  Thermometer,
  Droplets,
  Gauge,
  Info
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

import SensorChart from "../components/manufacturing/SensorChart";
import BatchTimeline from "../components/manufacturing/BatchTimeline";
import PredictiveRiskCard from "../components/manufacturing/PredictiveRiskCard";

export default function ManufacturingAnalytics() {
  const queryClient = useQueryClient();
  const [selectedFacility, setSelectedFacility] = useState("all");
  const [simulationActive, setSimulationActive] = useState(false);
  const [sensorData, setSensorData] = useState({
    temperature: [],
    humidity: [],
    pressure: []
  });

  const { data: facilities = [] } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => base44.entities.Facility.list()
  });

  const { data: batches = [], isLoading: loadingBatches } = useQuery({
    queryKey: ['batches'],
    queryFn: () => base44.entities.Batch.list()
  });

  const { data: sensorReadings = [] } = useQuery({
    queryKey: ['sensorReadings'],
    queryFn: () => base44.entities.SensorReading.list('-created_date', 100)
  });

  const createDeviationMutation = useMutation({
    mutationFn: (data) => base44.entities.Deviation.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deviations'] });
    }
  });

  const createSensorReadingMutation = useMutation({
    mutationFn: (data) => base44.entities.SensorReading.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sensorReadings'] });
    }
  });

  // Sensor thresholds
  const thresholds = {
    temperature: { min: 18, max: 25, unit: "°C" },
    humidity: { min: 35, max: 65, unit: "%" },
    pressure: { min: 995, max: 1015, unit: "hPa" }
  };

  // Simulate sensor readings
  useEffect(() => {
    if (!simulationActive) return;

    const interval = setInterval(() => {
      const facilityId = facilities.length > 0 ? facilities[0].id : "facility-1";
      const batchId = batches.length > 0 ? batches[0].batch_id : "BATCH-001";

      // Generate readings
      const newReadings = {
        temperature: {
          sensor_type: "temperature",
          value: 20 + (Math.random() * 8 - 2), // 18-28
          unit: "°C",
          min_threshold: thresholds.temperature.min,
          max_threshold: thresholds.temperature.max,
          facility_id: facilityId,
          batch_id: batchId,
          timestamp: new Date().toISOString()
        },
        humidity: {
          sensor_type: "humidity",
          value: 45 + (Math.random() * 30 - 10), // 35-75
          unit: "%",
          min_threshold: thresholds.humidity.min,
          max_threshold: thresholds.humidity.max,
          facility_id: facilityId,
          batch_id: batchId,
          timestamp: new Date().toISOString()
        },
        pressure: {
          sensor_type: "pressure",
          value: 1005 + (Math.random() * 20 - 10), // 995-1025
          unit: "hPa",
          min_threshold: thresholds.pressure.min,
          max_threshold: thresholds.pressure.max,
          facility_id: facilityId,
          batch_id: batchId,
          timestamp: new Date().toISOString()
        }
      };

      // Check for out of range and set flag
      Object.keys(newReadings).forEach(key => {
        const reading = newReadings[key];
        reading.is_out_of_range = reading.value < reading.min_threshold || reading.value > reading.max_threshold;
        
        // Auto-create deviation if out of range
        if (reading.is_out_of_range && Math.random() > 0.7) {
          createDeviationMutation.mutate({
            deviation_id: `DEV-AUTO-${Date.now()}`,
            facility_id: facilityId,
            batch_id: batchId,
            type: "environmental",
            severity: reading.value < reading.min_threshold - 5 || reading.value > reading.max_threshold + 5 ? "major" : "minor",
            description: `Automated detection: ${key} reading of ${reading.value.toFixed(1)}${reading.unit} exceeded threshold (${reading.min_threshold}-${reading.max_threshold}${reading.unit})`,
            status: "open",
            detected_date: new Date().toISOString().split('T')[0]
          });
        }
      });

      // Update local state
      setSensorData(prev => ({
        temperature: [...prev.temperature.slice(-19), newReadings.temperature],
        humidity: [...prev.humidity.slice(-19), newReadings.humidity],
        pressure: [...prev.pressure.slice(-19), newReadings.pressure]
      }));

      // Save to database (optional - only temperature to avoid too many records)
      if (Math.random() > 0.5) {
        createSensorReadingMutation.mutate(newReadings.temperature);
      }

    }, 2000);

    return () => clearInterval(interval);
  }, [simulationActive, facilities, batches]);

  // Initialize sensor data from database
  useEffect(() => {
    if (sensorReadings.length > 0) {
      const grouped = {
        temperature: sensorReadings.filter(r => r.sensor_type === 'temperature').slice(0, 20),
        humidity: sensorReadings.filter(r => r.sensor_type === 'humidity').slice(0, 20),
        pressure: sensorReadings.filter(r => r.sensor_type === 'pressure').slice(0, 20)
      };
      setSensorData(grouped);
    }
  }, [sensorReadings]);

  // Calculate predictive risk score
  const calculateRiskScore = () => {
    let score = 15; // Base risk
    
    // Check recent out of range readings
    const recentTemp = sensorData.temperature.slice(-5);
    const recentHumidity = sensorData.humidity.slice(-5);
    const recentPressure = sensorData.pressure.slice(-5);

    const tempOOR = recentTemp.filter(r => r.is_out_of_range).length;
    const humOOR = recentHumidity.filter(r => r.is_out_of_range).length;
    const presOOR = recentPressure.filter(r => r.is_out_of_range).length;

    score += tempOOR * 15;
    score += humOOR * 10;
    score += presOOR * 8;

    // Add variance factor (simulated)
    score += Math.floor(Math.random() * 10);

    return Math.min(score, 95);
  };

  const riskFactors = [
    { name: "Temperature Variance", impact: sensorData.temperature.filter(r => r.is_out_of_range).length * 15 },
    { name: "Humidity Instability", impact: sensorData.humidity.filter(r => r.is_out_of_range).length * 10 },
    { name: "Pressure Fluctuations", impact: sensorData.pressure.filter(r => r.is_out_of_range).length * 8 },
    { name: "Historical Pattern", impact: Math.floor(Math.random() * 15) }
  ];

  const filteredBatches = selectedFacility === "all"
    ? batches
    : batches.filter(b => b.facility_id === selectedFacility);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
              Prototype
            </Badge>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Quality & Predictive Risk
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Manufacturing Analytics</h1>
          <p className="text-slate-500 mt-1">Real-time sensor monitoring and predictive risk analysis</p>
        </div>
        <div className="flex items-center gap-4">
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
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100">
            <Switch 
              checked={simulationActive} 
              onCheckedChange={setSimulationActive}
              id="simulation"
            />
            <Label htmlFor="simulation" className="text-sm cursor-pointer">
              {simulationActive ? (
                <span className="flex items-center gap-1 text-emerald-600">
                  <Activity className="w-4 h-4 animate-pulse" />
                  Live Simulation
                </span>
              ) : (
                <span className="flex items-center gap-1 text-slate-500">
                  <Pause className="w-4 h-4" />
                  Paused
                </span>
              )}
            </Label>
          </div>
        </div>
      </div>

      {/* Sensor Monitoring */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Live Sensor Monitoring</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <SensorChart 
            readings={sensorData.temperature}
            sensorType="temperature"
            title="Temperature"
            unit="°C"
            minThreshold={thresholds.temperature.min}
            maxThreshold={thresholds.temperature.max}
          />
          <SensorChart 
            readings={sensorData.humidity}
            sensorType="humidity"
            title="Humidity"
            unit="%"
            minThreshold={thresholds.humidity.min}
            maxThreshold={thresholds.humidity.max}
          />
          <SensorChart 
            readings={sensorData.pressure}
            sensorType="pressure"
            title="Pressure"
            unit="hPa"
            minThreshold={thresholds.pressure.min}
            maxThreshold={thresholds.pressure.max}
          />
        </div>
      </div>

      {/* Batch Timeline & Predictive Risk */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BatchTimeline batches={filteredBatches} />
        </div>
        <div>
          <PredictiveRiskCard 
            riskScore={calculateRiskScore()}
            factors={riskFactors}
            timeframe="24-72 hours"
          />
        </div>
      </div>

      {/* Batch Quality Metrics */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">Batch Quality Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 rounded-lg bg-slate-50">
              <p className="text-sm text-slate-500 mb-2">Average Yield</p>
              <p className="text-3xl font-bold text-slate-900">
                {filteredBatches.length > 0 
                  ? (filteredBatches.reduce((sum, b) => sum + (b.yield_percentage || 0), 0) / filteredBatches.length).toFixed(1)
                  : 0}%
              </p>
              <Progress 
                value={filteredBatches.length > 0 
                  ? (filteredBatches.reduce((sum, b) => sum + (b.yield_percentage || 0), 0) / filteredBatches.length)
                  : 0} 
                className="h-2 mt-3" 
              />
            </div>

            <div className="text-center p-4 rounded-lg bg-emerald-50">
              <p className="text-sm text-slate-500 mb-2">Batches Released</p>
              <p className="text-3xl font-bold text-emerald-600">
                {filteredBatches.filter(b => b.status === 'released').length}
              </p>
              <p className="text-xs text-slate-500 mt-2">This month</p>
            </div>

            <div className="text-center p-4 rounded-lg bg-amber-50">
              <p className="text-sm text-slate-500 mb-2">On Hold</p>
              <p className="text-3xl font-bold text-amber-600">
                {filteredBatches.filter(b => b.status === 'on_hold').length}
              </p>
              <p className="text-xs text-slate-500 mt-2">Pending investigation</p>
            </div>

            <div className="text-center p-4 rounded-lg bg-blue-50">
              <p className="text-sm text-slate-500 mb-2">In Progress</p>
              <p className="text-3xl font-bold text-blue-600">
                {filteredBatches.filter(b => b.status === 'in_progress').length}
              </p>
              <p className="text-xs text-slate-500 mt-2">Active production</p>
            </div>
          </div>

          {/* Batch Details Table */}
          <div className="mt-6">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100">
                  <TableHead className="text-xs font-semibold text-slate-500">Batch ID</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Product</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Stage</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Yield</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Quantity</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-slate-500">Deviations</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBatches.map((batch) => (
                  <TableRow key={batch.id} className="border-slate-100 hover:bg-slate-50">
                    <TableCell className="font-mono text-sm">{batch.batch_id}</TableCell>
                    <TableCell className="font-medium">{batch.product_sku}</TableCell>
                    <TableCell className="capitalize text-sm">{batch.stage?.replace('_', ' ')}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={batch.yield_percentage} className="h-1.5 w-16" />
                        <span className="text-sm font-medium">{batch.yield_percentage?.toFixed(1)}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{batch.quantity?.toLocaleString()} units</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        batch.status === 'in_progress' ? 'bg-blue-50 text-blue-700' :
                        batch.status === 'released' ? 'bg-emerald-50 text-emerald-700' :
                        batch.status === 'on_hold' ? 'bg-amber-50 text-amber-700' :
                        'bg-red-50 text-red-700'
                      }>
                        {batch.status?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {batch.deviation_count > 0 ? (
                        <Badge variant="outline" className="bg-red-50 text-red-700">
                          {batch.deviation_count}
                        </Badge>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Process Control Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold">Temperature Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { range: '18-20°C', count: sensorData.temperature.filter(r => r.value >= 18 && r.value < 20).length },
                  { range: '20-22°C', count: sensorData.temperature.filter(r => r.value >= 20 && r.value < 22).length },
                  { range: '22-24°C', count: sensorData.temperature.filter(r => r.value >= 22 && r.value < 24).length },
                  { range: '24-25°C', count: sensorData.temperature.filter(r => r.value >= 24 && r.value <= 25).length },
                  { range: '>25°C', count: sensorData.temperature.filter(r => r.value > 25).length }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="range" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold">Out of Range Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { sensor: 'Temperature', events: sensorData.temperature.filter(r => r.is_out_of_range).length, color: 'bg-red-500' },
                { sensor: 'Humidity', events: sensorData.humidity.filter(r => r.is_out_of_range).length, color: 'bg-orange-500' },
                { sensor: 'Pressure', events: sensorData.pressure.filter(r => r.is_out_of_range).length, color: 'bg-amber-500' }
              ].map((item) => (
                <div key={item.sensor}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-600">{item.sensor}</span>
                    <span className={`text-lg font-bold ${item.events > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {item.events}
                    </span>
                  </div>
                  <Progress 
                    value={item.events > 0 ? Math.min((item.events / 20) * 100, 100) : 0} 
                    className={`h-2 ${item.events > 0 ? item.color : 'bg-emerald-500'}`} 
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Banner */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-50 to-blue-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-purple-100">
              <Info className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Predictive Risk Model — Alpha (Simulated Data)</h3>
              <p className="text-sm text-slate-600 mb-3">
                This prototype demonstrates decision-support analytics using rolling averages, threshold-based scoring, 
                and pattern detection. The model is designed for early warning assessment and pilot-stage evaluation.
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-white">Rolling Averages</Badge>
                <Badge variant="outline" className="bg-white">Threshold Logic</Badge>
                <Badge variant="outline" className="bg-white">Pattern Detection</Badge>
                <Badge variant="outline" className="bg-white">Automated Alerting</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <div className="text-center py-4 border-t border-slate-200">
        <p className="text-xs text-slate-400">
          PharmaNexa PCSRI Alpha Prototype — Simulated Manufacturing Data — Not for Production Use
        </p>
      </div>
    </div>
  );
}