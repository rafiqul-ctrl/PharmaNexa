import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Building2, AlertTriangle, CheckCircle2, Clock } from "lucide-react";

export default function FacilityCard({ facility }) {
  const getStatusColor = (score) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-amber-500";
    return "bg-red-500";
  };

  const getStatusBadge = (status) => {
    const styles = {
      operational: "bg-emerald-50 text-emerald-700 border-emerald-200",
      under_review: "bg-amber-50 text-amber-700 border-amber-200",
      maintenance: "bg-slate-50 text-slate-700 border-slate-200"
    };
    return styles[status] || styles.operational;
  };

  return (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-100 group-hover:bg-slate-200 transition-colors">
              <Building2 className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">{facility.name}</CardTitle>
              <p className="text-sm text-slate-500">{facility.location}</p>
            </div>
          </div>
          <Badge variant="outline" className={`text-xs ${getStatusBadge(facility.status)}`}>
            {facility.status?.replace("_", " ")}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Compliance Score */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-600">Compliance Score</span>
            <span className="text-sm font-bold text-slate-900">{facility.compliance_score}%</span>
          </div>
          <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 ${getStatusColor(facility.compliance_score)}`}
              style={{ width: `${facility.compliance_score}%` }}
            />
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-50 border border-red-100">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <div>
              <p className="text-xs text-red-600">Open Deviations</p>
              <p className="text-lg font-bold text-red-700">{facility.open_deviations || 0}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-100">
            <Clock className="w-4 h-4 text-amber-500" />
            <div>
              <p className="text-xs text-amber-600">Open CAPAs</p>
              <p className="text-lg font-bold text-amber-700">{facility.open_capas || 0}</p>
            </div>
          </div>
        </div>

        {/* Audit Readiness */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-500" />
            <span className="text-sm text-slate-600">Audit Readiness</span>
          </div>
          <span className="text-sm font-bold text-slate-900">{facility.audit_readiness_score || 0}%</span>
        </div>
      </CardContent>
    </Card>
  );
}