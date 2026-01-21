import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Truck, Clock, Star, AlertTriangle, CheckCircle } from "lucide-react";

export default function SupplierMetrics({ suppliers }) {
  const getStatusBadge = (status) => {
    const styles = {
      approved: "bg-emerald-100 text-emerald-700 border-emerald-200",
      conditional: "bg-amber-100 text-amber-700 border-amber-200",
      under_review: "bg-blue-100 text-blue-700 border-blue-200",
      suspended: "bg-red-100 text-red-700 border-red-200"
    };
    return styles[status] || styles.approved;
  };

  const getDeliveryColor = (rate) => {
    if (rate >= 95) return "text-emerald-600";
    if (rate >= 85) return "text-amber-600";
    return "text-red-600";
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-purple-500" />
          <CardTitle className="text-lg font-semibold">Supplier Performance</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {suppliers.map((supplier) => (
          <div 
            key={supplier.id} 
            className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-slate-900">{supplier.name}</h4>
                  <Badge variant="outline" className={`text-xs ${getStatusBadge(supplier.status)}`}>
                    {supplier.status?.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-sm text-slate-500">{supplier.material_type}</p>
              </div>
              {supplier.is_backup && (
                <Badge variant="outline" className="text-xs bg-slate-50">
                  Backup
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4">
              {/* Lead Time */}
              <div className="p-3 rounded-lg bg-slate-50">
                <div className="flex items-center gap-1 mb-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span className="text-xs text-slate-500">Lead Time</span>
                </div>
                <p className="text-lg font-semibold text-slate-700">{supplier.lead_time_days} days</p>
              </div>

              {/* On-Time Delivery */}
              <div className="p-3 rounded-lg bg-slate-50">
                <div className="flex items-center gap-1 mb-1">
                  <CheckCircle className="w-3 h-3 text-slate-400" />
                  <span className="text-xs text-slate-500">On-Time</span>
                </div>
                <p className={`text-lg font-semibold ${getDeliveryColor(supplier.on_time_delivery_rate)}`}>
                  {supplier.on_time_delivery_rate}%
                </p>
              </div>

              {/* Quality Rating */}
              <div className="p-3 rounded-lg bg-slate-50">
                <div className="flex items-center gap-1 mb-1">
                  <Star className="w-3 h-3 text-slate-400" />
                  <span className="text-xs text-slate-500">Quality</span>
                </div>
                <div className="flex items-center gap-1">
                  <p className="text-lg font-semibold text-slate-700">{supplier.quality_rating}</p>
                  <span className="text-xs text-slate-400">/100</span>
                </div>
              </div>
            </div>

            {/* Quality Progress */}
            <div className="mt-3">
              <Progress value={supplier.quality_rating} className="h-1.5" />
            </div>
          </div>
        ))}
        {suppliers.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            No suppliers found
          </div>
        )}
      </CardContent>
    </Card>
  );
}