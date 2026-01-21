import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Brain, AlertTriangle, TrendingUp, Activity, Info } from "lucide-react";

export default function PredictiveRiskCard({ riskScore, factors, timeframe = "24-72 hours" }) {
  const getRiskLevel = () => {
    if (riskScore >= 75) return { label: "High Risk", color: "text-red-600", bg: "bg-red-100" };
    if (riskScore >= 50) return { label: "Elevated", color: "text-amber-600", bg: "bg-amber-100" };
    if (riskScore >= 25) return { label: "Moderate", color: "text-yellow-600", bg: "bg-yellow-100" };
    return { label: "Low Risk", color: "text-emerald-600", bg: "bg-emerald-100" };
  };

  const risk = getRiskLevel();

  const getProgressColor = () => {
    if (riskScore >= 75) return "bg-red-500";
    if (riskScore >= 50) return "bg-amber-500";
    if (riskScore >= 25) return "bg-yellow-500";
    return "bg-emerald-500";
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-purple-100">
              <Brain className="w-4 h-4 text-purple-500" />
            </div>
            <CardTitle className="text-base font-semibold">Predictive Risk Analysis</CardTitle>
          </div>
          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
            Alpha Model
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Risk Score Display */}
        <div className="text-center mb-6">
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${risk.bg}`}>
            <div className="text-center">
              <p className={`text-3xl font-bold ${risk.color}`}>{riskScore}%</p>
            </div>
          </div>
          <p className={`mt-2 font-semibold ${risk.color}`}>{risk.label}</p>
          <p className="text-sm text-slate-500">Probability of deviation in {timeframe}</p>
        </div>

        {/* Risk Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Low</span>
            <span>High</span>
          </div>
          <div className="relative h-3 bg-gradient-to-r from-emerald-200 via-amber-200 to-red-200 rounded-full overflow-hidden">
            <div 
              className="absolute top-0 w-1 h-full bg-slate-800 rounded-full transition-all duration-500"
              style={{ left: `${Math.min(riskScore, 100)}%`, transform: 'translateX(-50%)' }}
            />
          </div>
        </div>

        {/* Contributing Factors */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Contributing Factors</p>
          {factors.map((factor, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-600">{factor.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16">
                  <Progress value={factor.impact} className="h-1.5" />
                </div>
                <span className="text-sm font-medium text-slate-700">{factor.impact}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-100">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-500 mt-0.5" />
            <p className="text-xs text-amber-700">
              Predictive Risk Model — Alpha (Simulated Data). Uses rolling averages and threshold logic for early warning assessment.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}