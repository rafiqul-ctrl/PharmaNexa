import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FileText, Plus, Download, Eye, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function DocumentRegister({ documents, onView, onCreate }) {
  const getTypeBadge = (type) => {
    const styles = {
      sop: "bg-blue-100 text-blue-700 border-blue-200",
      batch_record: "bg-purple-100 text-purple-700 border-purple-200",
      validation_report: "bg-emerald-100 text-emerald-700 border-emerald-200",
      deviation_report: "bg-red-100 text-red-700 border-red-200",
      capa_report: "bg-orange-100 text-orange-700 border-orange-200",
      audit_report: "bg-cyan-100 text-cyan-700 border-cyan-200"
    };
    return styles[type] || styles.sop;
  };

  const getStatusBadge = (status) => {
    const styles = {
      draft: "bg-slate-100 text-slate-700 border-slate-200",
      under_review: "bg-amber-100 text-amber-700 border-amber-200",
      approved: "bg-emerald-100 text-emerald-700 border-emerald-200",
      superseded: "bg-purple-100 text-purple-700 border-purple-200",
      expired: "bg-red-100 text-red-700 border-red-200"
    };
    return styles[status] || styles.draft;
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            <CardTitle className="text-lg font-semibold">Document Register</CardTitle>
          </div>
          <Button size="sm" onClick={onCreate} className="bg-slate-900 hover:bg-slate-800">
            <Plus className="w-4 h-4 mr-1" />
            Add Document
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100">
                <TableHead className="text-xs font-semibold text-slate-500">Document ID</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Title</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Type</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Version</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Status</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500">Effective Date</TableHead>
                <TableHead className="text-xs font-semibold text-slate-500"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id} className="border-slate-100 hover:bg-slate-50">
                  <TableCell className="font-mono text-sm text-slate-600">{doc.document_id}</TableCell>
                  <TableCell>
                    <span className="text-sm font-medium text-slate-700 line-clamp-1">{doc.title}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${getTypeBadge(doc.type)}`}>
                      {doc.type?.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600">{doc.version}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${getStatusBadge(doc.status)}`}>
                      {doc.status?.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {doc.effective_date && (
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(doc.effective_date), "MMM d, yyyy")}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => onView(doc)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {documents.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            No documents registered
          </div>
        )}
      </CardContent>
    </Card>
  );
}