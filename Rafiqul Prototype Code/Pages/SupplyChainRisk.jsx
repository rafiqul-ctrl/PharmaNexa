import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  Truck, 
  Package, 
  Building2, 
  AlertTriangle,
  TrendingDown,
  Calendar,
  BarChart3,
  Info,
  Lightbulb
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";

import InventoryTable from "../components/supply/InventoryTable";
import SupplierMetrics from "../components/supply/SupplierMetrics";
import ShortageRiskMatrix from "../components/supply/ShortageRiskMatrix";

export default function SupplyChainRisk() {
  const [selectedFacility, setSelectedFacility] = useState("all");
  const [inventoryFilter, setInventoryFilter] = useState("all");

  const { data: facilities = [] } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => base44.entities.Facility.list()
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list()
  });

  const { data: inventory = [], isLoading: loadingInventory } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => base44.entities.Inventory.list()
  });

  const { data: suppliers = [], isLoading: loadingSuppliers } = useQuery({
    queryKey: ['suppliers'],
    queryFn: () => base44.entities.Supplier.list()
  });

  const isLoading = loadingProducts || loadingInventory || loadingSuppliers;

  // Filter data
  const filteredInventory = selectedFacility === "all"
    ? inventory
    : inventory.filter(i => i.facility_id === selectedFacility);

  const filteredProducts = selectedFacility === "all"
    ? products
    : products.filter(p => p.facility_id === selectedFacility);

  // Generate forecast data (simulated)
  const generateForecastData = () => {
    const data = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        inventory: Math.max(0, 100000 - (i * 3200) + (Math.random() * 5000 - 2500)),
        demand: 3000 + (Math.random() * 500)
      });
    }
    return data;
  };

  const forecastData = generateForecastData();

  // Calculate summary metrics
  const criticalItems = filteredInventory.filter(i => {
    const ratio = i.quantity / i.reorder_point;
    return ratio <= 0.5;
  }).length;

  const lowStockItems = filteredInventory.filter(i => {
    const ratio = i.quantity / i.reorder_point;
    return ratio > 0.5 && ratio <= 1;
  }).length;

  const avgDaysOfSupply = filteredInventory.length > 0
    ? Math.round(filteredInventory.reduce((sum, i) => sum + (i.days_of_supply || 0), 0) / filteredInventory.length)
    : 0;

  // Risk distribution for chart
  const riskDistribution = [
    { risk: "Critical", count: filteredProducts.filter(p => p.shortage_risk === 'critical').length, color: "#ef4444" },
    { risk: "High", count: filteredProducts.filter(p => p.shortage_risk === 'high').length, color: "#f97316" },
    { risk: "Medium", count: filteredProducts.filter(p => p.shortage_risk === 'medium').length, color: "#eab308" },
    { risk: "Low", count: filteredProducts.filter(p => p.shortage_risk === 'low').length, color: "#22c55e" }
  ];

  // Calculate at-risk products
  const atRiskProducts = filteredProducts.filter(p => 
    p.shortage_risk === 'critical' || p.shortage_risk === 'high'
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
              Prototype
            </Badge>
            <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
              Drug Shortage Intelligence
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Supply Chain & Drug Shortage Risk</h1>
          <p className="text-slate-500 mt-1">Inventory monitoring, supplier metrics, and shortage forecasting</p>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Critical Stock Items</p>
                <p className="text-2xl font-bold text-red-600">{criticalItems}</p>
              </div>
              <div className="p-3 rounded-xl bg-red-50">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Low Stock Items</p>
                <p className="text-2xl font-bold text-amber-600">{lowStockItems}</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50">
                <TrendingDown className="w-5 h-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Avg Days of Supply</p>
                <p className="text-2xl font-bold text-slate-700">{avgDaysOfSupply}</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50">
                <Calendar className="w-5 h-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Active Suppliers</p>
                <p className="text-2xl font-bold text-emerald-600">{suppliers.filter(s => s.status === 'approved').length}</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50">
                <Truck className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      ) : (
        <>
          {/* Forecast and Risk Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Stockout Forecast */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-500" />
                  <CardTitle className="text-lg font-semibold">30-Day Inventory Forecast</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={forecastData}>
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
                      <Line 
                        type="monotone" 
                        dataKey="inventory" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        dot={false}
                        name="Projected Inventory"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-xs text-slate-500 mt-2 text-center">
                  Simple time-series projection based on current consumption rates
                </p>
              </CardContent>
            </Card>

            {/* Risk Distribution */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  <CardTitle className="text-lg font-semibold">SKU Risk Distribution</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={riskDistribution} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                      <YAxis type="category" dataKey="risk" tick={{ fontSize: 12 }} stroke="#94a3b8" width={80} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'white', 
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                        {riskDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Views */}
          <Tabs defaultValue="inventory" className="space-y-4">
            <TabsList className="bg-slate-100">
              <TabsTrigger value="inventory" className="gap-2">
                <Package className="w-4 h-4" />
                Inventory
              </TabsTrigger>
              <TabsTrigger value="suppliers" className="gap-2">
                <Truck className="w-4 h-4" />
                Suppliers
              </TabsTrigger>
              <TabsTrigger value="shortage" className="gap-2">
                <AlertTriangle className="w-4 h-4" />
                Shortage Risk
              </TabsTrigger>
            </TabsList>

            <TabsContent value="inventory">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-sm text-slate-500">Filter by type:</span>
                <Select value={inventoryFilter} onValueChange={setInventoryFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="raw_material">Raw Materials</SelectItem>
                    <SelectItem value="wip">Work in Progress</SelectItem>
                    <SelectItem value="finished_goods">Finished Goods</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <InventoryTable inventory={filteredInventory} filterType={inventoryFilter} />
            </TabsContent>

            <TabsContent value="suppliers">
              <SupplierMetrics suppliers={suppliers} />
            </TabsContent>

            <TabsContent value="shortage">
              <ShortageRiskMatrix products={filteredProducts} />
            </TabsContent>
          </Tabs>
        </>
      )}

      {/* Production Capacity vs Demand */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">Production Capacity Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredProducts.map((product) => {
              const capacityUtilization = product.current_inventory && product.monthly_demand 
                ? Math.min((product.monthly_demand / (product.current_inventory + product.monthly_demand)) * 100, 100)
                : 0;
              return (
                <div key={product.id} className="p-4 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-slate-900">{product.name}</p>
                      <p className="text-xs text-slate-500">{product.sku}</p>
                    </div>
                    <Badge variant="outline" className={
                      product.shortage_risk === 'critical' ? 'bg-red-100 text-red-700' :
                      product.shortage_risk === 'high' ? 'bg-orange-100 text-orange-700' :
                      'bg-slate-100 text-slate-700'
                    }>
                      {product.shortage_risk}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <div className="text-center p-2 bg-slate-50 rounded">
                      <p className="text-xs text-slate-500">Current Stock</p>
                      <p className="text-lg font-bold text-slate-900">{product.current_inventory?.toLocaleString()}</p>
                    </div>
                    <div className="text-center p-2 bg-slate-50 rounded">
                      <p className="text-xs text-slate-500">Monthly Demand</p>
                      <p className="text-lg font-bold text-slate-900">{product.monthly_demand?.toLocaleString()}</p>
                    </div>
                    <div className="text-center p-2 bg-slate-50 rounded">
                      <p className="text-xs text-slate-500">Coverage</p>
                      <p className="text-lg font-bold text-slate-900">
                        {product.current_inventory && product.monthly_demand 
                          ? ((product.current_inventory / product.monthly_demand) * 30).toFixed(0)
                          : 0} days
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-500">Capacity Utilization</span>
                      <span className="text-xs font-medium text-slate-700">{capacityUtilization.toFixed(0)}%</span>
                    </div>
                    <Progress value={capacityUtilization} className="h-2" />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Supply Chain Resilience Score */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">Supply Chain Resilience Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-3">
                <Truck className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-sm text-slate-500 mb-2">Supplier Reliability</p>
              <p className="text-3xl font-bold text-slate-900">
                {suppliers.length > 0 
                  ? Math.round(suppliers.reduce((sum, s) => sum + (s.on_time_delivery_rate || 0), 0) / suppliers.length)
                  : 0}%
              </p>
              <p className="text-xs text-slate-500 mt-2">Average on-time delivery</p>
            </div>

            <div className="text-center p-6 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-3">
                <Package className="w-8 h-8 text-emerald-600" />
              </div>
              <p className="text-sm text-slate-500 mb-2">Inventory Health</p>
              <p className="text-3xl font-bold text-slate-900">{avgDaysOfSupply}</p>
              <p className="text-xs text-slate-500 mt-2">Average days of supply</p>
            </div>

            <div className="text-center p-6 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 mb-3">
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>
              <p className="text-sm text-slate-500 mb-2">Risk Mitigation</p>
              <p className="text-3xl font-bold text-slate-900">
                {Math.round(((filteredProducts.length - atRiskProducts.length) / filteredProducts.length) * 100)}%
              </p>
              <p className="text-xs text-slate-500 mt-2">Products adequately covered</p>
            </div>
          </div>

          {/* Key Risk Indicators */}
          <div className="mt-6 p-4 rounded-lg bg-slate-50">
            <h4 className="font-medium text-slate-900 mb-3">Key Risk Indicators</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-500">Single-Source Items</p>
                <p className="text-xl font-bold text-amber-600">
                  {suppliers.filter(s => !s.is_backup).length}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Backup Suppliers</p>
                <p className="text-xl font-bold text-emerald-600">
                  {suppliers.filter(s => s.is_backup).length}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Under Review</p>
                <p className="text-xl font-bold text-amber-600">
                  {suppliers.filter(s => s.status === 'under_review').length}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Avg Lead Time</p>
                <p className="text-xl font-bold text-slate-900">
                  {suppliers.length > 0 
                    ? Math.round(suppliers.reduce((sum, s) => sum + (s.lead_time_days || 0), 0) / suppliers.length)
                    : 0} days
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommended Actions */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-blue-600" />
            Recommended Mitigation Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {atRiskProducts.length > 0 && (
              <div className="p-4 rounded-lg bg-white border border-blue-200">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-red-100">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h5 className="font-medium text-slate-900 mb-1">Expedite Production</h5>
                    <p className="text-sm text-slate-600">
                      {atRiskProducts.length} critical SKU{atRiskProducts.length > 1 ? 's' : ''} require immediate production prioritization
                    </p>
                  </div>
                </div>
              </div>
            )}

            {criticalItems > 0 && (
              <div className="p-4 rounded-lg bg-white border border-blue-200">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-orange-100">
                    <Package className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h5 className="font-medium text-slate-900 mb-1">Inventory Replenishment</h5>
                    <p className="text-sm text-slate-600">
                      {criticalItems} item{criticalItems > 1 ? 's' : ''} below critical stock levels — initiate emergency orders
                    </p>
                  </div>
                </div>
              </div>
            )}

            {suppliers.filter(s => s.status === 'under_review').length > 0 && (
              <div className="p-4 rounded-lg bg-white border border-blue-200">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-100">
                    <Truck className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h5 className="font-medium text-slate-900 mb-1">Supplier Diversification</h5>
                    <p className="text-sm text-slate-600">
                      Activate backup suppliers for materials under review
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="p-4 rounded-lg bg-white border border-blue-200">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h5 className="font-medium text-slate-900 mb-1">Demand Forecasting Review</h5>
                  <p className="text-sm text-slate-600">
                    Update forecasts based on seasonal trends and market conditions
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Banner */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-amber-50 to-orange-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-amber-100">
              <Info className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Supply Chain & Drug Shortage Risk (Prototype Data)</h3>
              <p className="text-sm text-slate-600 mb-3">
                This module demonstrates how quality signals, production capacity, raw material constraints, and demand 
                pressure can be integrated to predict and mitigate drug shortage risks at a national scale. All data 
                shown is simulated for demonstration purposes.
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-white">Inventory Tracking</Badge>
                <Badge variant="outline" className="bg-white">Supplier Performance</Badge>
                <Badge variant="outline" className="bg-white">Shortage Forecasting</Badge>
                <Badge variant="outline" className="bg-white">Mitigation Recommendations</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <div className="text-center py-4 border-t border-slate-200">
        <p className="text-xs text-slate-400">
          PharmaNexa PCSRI Alpha Prototype — Supply Chain Risk Intelligence — Not for Production Use
        </p>
      </div>
    </div>
  );
}