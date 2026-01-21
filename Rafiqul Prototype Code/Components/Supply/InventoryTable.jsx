import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Package, AlertTriangle, TrendingDown } from "lucide-react";

export default function InventoryTable({ inventory, filterType = "all" }) {
  const filteredInventory = filterType === "all" 
    ? inventory 
    : inventory.filter(item => item.item_type === filterType);

  const getTypeBadge = (type) => {
    const styles = {
      raw_material: "bg-blue-100 text-blue-700 border-blue-200",
      wip: "bg-purple-100 text-purple-700 border-purple-200",
      finished_goods: "bg-emerald-100 text-emerald-700 border-emerald-200"
    };
    return styles[type] || styles.raw_material;
  };

  const getStockStatus = (item) => {
    const ratio = item.quantity / item.reorder_point;
    if (ratio <= 0.5) return { label: "Critical", color: "text-red-600", progress: "bg-red-500" };
    if (ratio <= 1) return { label: "Low", color: "text-amber-600", progress: "bg-amber-500" };
    return { label: "Adequate", color: "text-emerald-600", progress: "bg-emerald-500" };
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-500" />
          <CardTitle className="text-lg font-semibold">Inventory Status</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100">
                <TableHead className="text-xs font-semibold text-slate-500">Item</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Type</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Quantity</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Stock Level</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Days of Supply</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.map((item) => {
                const status = getStockStatus(item);
                const stockPercentage = Math.min((item.quantity / (item.reorder_point * 2)) * 100, 100);
                return (
                  <TableRow key={item.id} className="border-slate-100 hover:bg-slate-50">
                    <TableCell>
                      <div>
                        <span className="text-sm font-medium text-slate-700">{item.item_name}</span>
                        {item.sku && (
                          <p className="text-xs text-slate-400 font-mono">{item.sku}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${getTypeBadge(item.item_type)}`}>
                        {item.item_type?.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium text-slate-700">
                        {item.quantity?.toLocaleString()} {item.unit}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="w-24">
                        <Progress value={stockPercentage} className={`h-2 ${status.progress}`} />
                        <p className="text-xs text-slate-500 mt-1">
                          Reorder: {item.reorder_point?.toLocaleString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {item.days_of_supply <= 14 && (
                          <TrendingDown className="w-4 h-4 text-red-500" />
                        )}
                        <span className={`font-semibold ${item.days_of_supply <= 14 ? 'text-red-600' : 'text-slate-700'}`}>
                          {item.days_of_supply} days
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {status.label === "Critical" && <AlertTriangle className="w-4 h-4 text-red-500" />}
                        <span className={`text-sm font-medium ${status.color}`}>{status.label}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        {filteredInventory.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            No inventory items found
          </div>
        )}
      </CardContent>
    </Card>
  );
}