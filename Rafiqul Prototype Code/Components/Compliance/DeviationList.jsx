import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { AlertCircle, Eye, Plus, Clock } from "lucide-react";
import { format } from "date-fns";

export default function DeviationList({ deviations, onView, onCreate }) {
  const getSeverityBadge = (severity) => {
    const styles = {
      critical: "bg-red-100 text-red-700 border-red-200",
      major: "bg-orange-100 text-orange-700 border-orange-200",
      minor: "bg-amber-100 text-amber-700 border-amber-200"
    };
    return styles[severity] || styles.minor;
  };

  const getStatusBadge = (status) => {
    const styles = {
      open: "bg-red-50 text-red-700 border-red-200",
      under_investigation: "bg-blue-50 text-blue-700 border-blue-200",
      pending_capa: "bg-purple-50 text-purple-700 border-purple-200",
      closed: "bg-emerald-50 text-emerald-700 border-emerald-200"
    };
    return styles[status] || styles.open;
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <CardTitle className="text-lg font-semibold">Deviation Log</CardTitle>
          </div>
          <Button size="sm" onClick={onCreate} className="bg-slate-900 hover:bg-slate-800">
            <Plus className="w-4 h-4 mr-1" />
            New Deviation
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100">
                <TableHead className="text-xs font-semibold text-slate-500">ID</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Type</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Description</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Severity</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Status</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Due Date</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deviations.map((deviation) => (
                <TableRow key={deviation.id} className="border-slate-100 hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{deviation.deviation_id}</TableCell>
                  <TableCell>
                    <span className="text-sm capitalize text-slate-700">{deviation.type}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600 line-clamp-1 max-w-xs">{deviation.description}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${getSeverityBadge(deviation.severity)}`}>
                      {deviation.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${getStatusBadge(deviation.status)}`}>
                      {deviation.status?.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {deviation.due_date && (
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <Clock className="w-3 h-3" />
                        {format(new Date(deviation.due_date), "MMM d, yyyy")}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => onView(deviation)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {deviations.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            No deviations recorded
          </div>
        )}
      </CardContent>
    </Card>
  );
}