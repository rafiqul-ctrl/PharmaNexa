import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, TrendingDown, Package } from "lucide-react";

export default function RiskTable({ products, title = "At-Risk SKUs" }) {
  const getRiskBadge = (risk) => {
    const styles = {
      critical: "bg-red-100 text-red-700 border-red-200",
      high: "bg-orange-100 text-orange-700 border-orange-200",
      medium: "bg-amber-100 text-amber-700 border-amber-200",
      low: "bg-emerald-100 text-emerald-700 border-emerald-200"
    };
    return styles[risk] || styles.low;
  };

  const sortedProducts = [...products]
    .sort((a, b) => {
      const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return (riskOrder[a.shortage_risk] || 4) - (riskOrder[b.shortage_risk] || 4);
    })
    .slice(0, 5);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-slate-100">
              <TableHead className="text-xs font-semibold text-slate-500">SKU</TableHead>
              <TableHead className="text-xs font-semibold text-slate-500">Product</TableHead>
              <TableHead className="text-xs font-semibold text-slate-500">Risk Level</TableHead>
              <TableHead className="text-xs font-semibold text-slate-500 text-right">Days to Stockout</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedProducts.map((product) => (
              <TableRow key={product.id} className="border-slate-100 hover:bg-slate-50">
                <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-700">{product.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`text-xs ${getRiskBadge(product.shortage_risk)}`}>
                    {product.shortage_risk}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {product.days_to_stockout <= 30 && (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    )}
                    <span className={`font-semibold ${product.days_to_stockout <= 30 ? 'text-red-600' : 'text-slate-700'}`}>
                      {product.days_to_stockout} days
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {sortedProducts.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            No at-risk products found
          </div>
        )}
      </CardContent>
    </Card>
  );
}