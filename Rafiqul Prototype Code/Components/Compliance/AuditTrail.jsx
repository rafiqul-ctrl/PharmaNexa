import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  History, 
  Plus, 
  Edit, 
  Trash2, 
  RefreshCw, 
  UserCheck, 
  CheckCircle, 
  Eye 
} from "lucide-react";
import { format } from "date-fns";

export default function AuditTrail({ logs }) {
  const getActionIcon = (action) => {
    const icons = {
      create: Plus,
      update: Edit,
      delete: Trash2,
      status_change: RefreshCw,
      assignment: UserCheck,
      approval: CheckCircle,
      review: Eye
    };
    const Icon = icons[action] || History;
    return Icon;
  };

  const getActionColor = (action) => {
    const colors = {
      create: "bg-emerald-100 text-emerald-700",
      update: "bg-blue-100 text-blue-700",
      delete: "bg-red-100 text-red-700",
      status_change: "bg-purple-100 text-purple-700",
      assignment: "bg-amber-100 text-amber-700",
      approval: "bg-emerald-100 text-emerald-700",
      review: "bg-slate-100 text-slate-700"
    };
    return colors[action] || colors.review;
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-slate-500" />
          <CardTitle className="text-lg font-semibold">Audit Trail</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {logs.map((log, idx) => {
              const ActionIcon = getActionIcon(log.action);
              return (
                <div key={log.id || idx} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`p-2 rounded-full ${getActionColor(log.action)}`}>
                      <ActionIcon className="w-3.5 h-3.5" />
                    </div>
                    {idx < logs.length - 1 && (
                      <div className="w-px h-full bg-slate-200 my-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {log.user_name} <span className="text-slate-500 font-normal">{log.action?.replace("_", " ")}</span>
                        </p>
                        <p className="text-sm text-slate-600 mt-0.5">{log.details}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs bg-slate-50">
                            {log.entity_type}
                          </Badge>
                          {log.entity_id && (
                            <span className="text-xs text-slate-400 font-mono">{log.entity_id}</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">
                          {log.created_date && format(new Date(log.created_date), "MMM d, h:mm a")}
                        </p>
                        {log.user_role && (
                          <Badge variant="outline" className="text-xs mt-1 bg-slate-50">
                            {log.user_role}
                          </Badge>
                        )}
                      </div>
                    </div>
                    {(log.previous_value || log.new_value) && (
                      <div className="mt-2 p-2 rounded bg-slate-50 text-xs">
                        {log.previous_value && (
                          <p><span className="text-slate-500">From:</span> <span className="text-red-600">{log.previous_value}</span></p>
                        )}
                        {log.new_value && (
                          <p><span className="text-slate-500">To:</span> <span className="text-emerald-600">{log.new_value}</span></p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
        {logs.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            No audit records
          </div>
        )}
      </CardContent>
    </Card>
  );
}