import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingDown, Info, Lightbulb } from "lucide-react";

export default function ShortageRiskMatrix({ products }) {
  const getRiskBadge = (risk) => {
    const styles = {
      critical: { bg: "bg-red-500", text: "text-white" },
      high: { bg: "bg-orange-500", text: "text-white" },
      medium: { bg: "bg-amber-400", text: "text-slate-900" },
      low: { bg: "bg-emerald-500", text: "text-white" }
    };
    return styles[risk] || styles.low;
  };

  const getMitigations = (product) => {
    const mitigations = [];
    if (product.days_to_stockout <= 30) {
      mitigations.push("Increase safety stock levels");
      mitigations.push("Contact alternate suppliers");
    }
    if (product.shortage_risk === "high" || product.shortage_risk === "critical") {
      mitigations.push("Prioritize production scheduling");
      mitigations.push("Evaluate expedited shipping options");
    }
    return mitigations;
  };

  const sortedProducts = [...products].sort((a, b) => {
    const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return (riskOrder[a.shortage_risk] || 4) - (riskOrder[b.shortage_risk] || 4);
  });

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <CardTitle className="text-lg font-semibold">SKU Shortage Risk Assessment</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedProducts.map((product) => {
          const risk = getRiskBadge(product.shortage_risk);
          const mitigations = getMitigations(product);
          return (
            <div 
              key={product.id} 
              className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-12 rounded-full ${risk.bg}`} />
                  <div>
                    <h4 className="font-medium text-slate-900">{product.name}</h4>
                    <p className="text-sm text-slate-500 font-mono">{product.sku}</p>
                  </div>
                </div>
                <Badge className={`${risk.bg} ${risk.text} border-0`}>
                  {product.shortage_risk?.toUpperCase()}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="p-2 rounded bg-slate-50 text-center">
                  <p className="text-xs text-slate-500">Days to Stockout</p>
                  <p className={`text-lg font-bold ${product.days_to_stockout <= 30 ? 'text-red-600' : 'text-slate-700'}`}>
                    {product.days_to_stockout}
                  </p>
                </div>
                <div className="p-2 rounded bg-slate-50 text-center">
                  <p className="text-xs text-slate-500">Current Stock</p>
                  <p className="text-lg font-bold text-slate-700">{product.current_inventory?.toLocaleString()}</p>
                </div>
                <div className="p-2 rounded bg-slate-50 text-center">
                  <p className="text-xs text-slate-500">Monthly Demand</p>
                  <p className="text-lg font-bold text-slate-700">{product.monthly_demand?.toLocaleString()}</p>
                </div>
              </div>

              {/* Mitigations */}
              {mitigations.length > 0 && (
                <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
                  <div className="flex items-center gap-1 mb-2">
                    <Lightbulb className="w-4 h-4 text-blue-500" />
                    <span className="text-xs font-semibold text-blue-700">Recommended Mitigations</span>
                  </div>
                  <ul className="space-y-1">
                    {mitigations.map((m, idx) => (
                      <li key={idx} className="text-xs text-blue-600 flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-blue-400" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}

        {/* Disclaimer */}
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-500 mt-0.5" />
            <p className="text-xs text-amber-700">
              Supply Chain & Drug Shortage Risk (Prototype Data). Risk levels calculated using inventory, demand, and supplier performance metrics.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}