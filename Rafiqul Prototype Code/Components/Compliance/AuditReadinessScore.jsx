import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Shield, AlertTriangle, CheckCircle, Clock, FileX } from "lucide-react";

export default function AuditReadinessScore({ 
  score, 
  overdueCapas, 
  unresolvedDeviations, 
  missingDocuments, 
  repeatDeviations 
}) {
  const getScoreColor = () => {
    if (score >= 85) return "text-emerald-600";
    if (score >= 70) return "text-amber-600";
    return "text-red-600";
  };

  const getScoreGradient = () => {
    if (score >= 85) return "from-emerald-500 to-teal-500";
    if (score >= 70) return "from-amber-500 to-orange-500";
    return "from-red-500 to-rose-500";
  };

  const factors = [
    { 
      label: "Overdue CAPAs", 
      value: overdueCapas, 
      icon: Clock, 
      impact: overdueCapas * 5,
      color: "text-red-500"
    },
    { 
      label: "Unresolved Deviations", 
      value: unresolvedDeviations, 
      icon: AlertTriangle, 
      impact: unresolvedDeviations * 3,
      color: "text-orange-500"
    },
    { 
      label: "Missing Documents", 
      value: missingDocuments, 
      icon: FileX, 
      impact: missingDocuments * 4,
      color: "text-amber-500"
    },
    { 
      label: "Repeat Deviations", 
      value: repeatDeviations, 
      icon: AlertTriangle, 
      impact: repeatDeviations * 6,
      color: "text-purple-500"
    }
  ];

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-emerald-500" />
          <CardTitle className="text-lg font-semibold">Audit Readiness Score</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {/* Score Display */}
        <div className="flex items-center justify-center mb-6">
          <div className="relative">
            <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${getScoreGradient()} p-1`}>
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <div className="text-center">
                  <span className={`text-4xl font-bold ${getScoreColor()}`}>{score}</span>
                  <p className="text-xs text-slate-500 mt-1">out of 100</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Score Interpretation */}
        <div className="text-center mb-6">
          {score >= 85 && (
            <div className="flex items-center justify-center gap-2 text-emerald-600">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Audit Ready</span>
            </div>
          )}
          {score >= 70 && score < 85 && (
            <div className="flex items-center justify-center gap-2 text-amber-600">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">Needs Attention</span>
            </div>
          )}
          {score < 70 && (
            <div className="flex items-center justify-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">At Risk</span>
            </div>
          )}
        </div>

        {/* Risk Factors */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Score Factors</p>
          {factors.map((factor) => (
            <div key={factor.label} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
              <div className="flex items-center gap-2">
                <factor.icon className={`w-4 h-4 ${factor.color}`} />
                <span className="text-sm text-slate-600">{factor.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-slate-900">{factor.value}</span>
                {factor.impact > 0 && (
                  <span className="text-xs text-red-500">-{factor.impact}pts</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Calculation Note */}
        <p className="mt-4 text-xs text-slate-400 text-center">
          Score = 100 - (Overdue CAPAs × 5) - (Unresolved Deviations × 3) - (Missing Docs × 4) - (Repeat Deviations × 6)
        </p>
      </CardContent>
    </Card>
  );
}