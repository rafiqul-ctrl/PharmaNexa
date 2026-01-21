import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  FileCheck, 
  Plus, 
  ChevronRight, 
  User, 
  Search, 
  Wrench, 
  CheckCircle2, 
  Lock 
} from "lucide-react";
import { format } from "date-fns";

const CAPA_STAGES = [
  { key: "created", label: "Created", icon: Plus },
  { key: "assigned", label: "Assigned", icon: User },
  { key: "investigation", label: "Investigation", icon: Search },
  { key: "action", label: "Action", icon: Wrench },
  { key: "verification", label: "Verification", icon: CheckCircle2 },
  { key: "closed", label: "Closed", icon: Lock }
];

export default function CAPAWorkflow({ capas, onView, onCreate, onStatusUpdate }) {
  const getStageIndex = (status) => {
    return CAPA_STAGES.findIndex(s => s.key === status);
  };

  const getStageProgress = (status) => {
    const index = getStageIndex(status);
    return ((index + 1) / CAPA_STAGES.length) * 100;
  };

  const getPriorityBadge = (priority) => {
    const styles = {
      critical: "bg-red-100 text-red-700 border-red-200",
      high: "bg-orange-100 text-orange-700 border-orange-200",
      medium: "bg-amber-100 text-amber-700 border-amber-200",
      low: "bg-emerald-100 text-emerald-700 border-emerald-200"
    };
    return styles[priority] || styles.medium;
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-purple-500" />
            <CardTitle className="text-lg font-semibold">CAPA Workflow</CardTitle>
          </div>
          <Button size="sm" onClick={onCreate} className="bg-slate-900 hover:bg-slate-800">
            <Plus className="w-4 h-4 mr-1" />
            New CAPA
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Workflow Legend */}
        <div className="flex items-center gap-1 p-3 bg-slate-50 rounded-lg overflow-x-auto">
          {CAPA_STAGES.map((stage, idx) => (
            <React.Fragment key={stage.key}>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-white border border-slate-200">
                <stage.icon className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600 whitespace-nowrap">{stage.label}</span>
              </div>
              {idx < CAPA_STAGES.length - 1 && (
                <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* CAPA List */}
        <div className="space-y-3">
          {capas.map((capa) => (
            <div 
              key={capa.id} 
              className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all cursor-pointer"
              onClick={() => onView(capa)}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm text-slate-500">{capa.capa_id}</span>
                    <Badge variant="outline" className={`text-xs ${getPriorityBadge(capa.priority)}`}>
                      {capa.priority}
                    </Badge>
                  </div>
                  <h4 className="font-medium text-slate-900">{capa.title}</h4>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Due</p>
                  <p className="text-sm font-medium text-slate-700">
                    {capa.due_date ? format(new Date(capa.due_date), "MMM d") : "—"}
                  </p>
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Progress</span>
                  <span className="font-medium text-slate-700 capitalize">{capa.status?.replace("_", " ")}</span>
                </div>
                <Progress value={getStageProgress(capa.status)} className="h-2" />
              </div>

              {/* Stage Indicators */}
              <div className="flex items-center gap-1 mt-3">
                {CAPA_STAGES.map((stage, idx) => {
                  const currentIdx = getStageIndex(capa.status);
                  const isComplete = idx <= currentIdx;
                  const isCurrent = idx === currentIdx;
                  return (
                    <div 
                      key={stage.key}
                      className={`flex-1 h-1 rounded-full ${
                        isComplete ? (isCurrent ? 'bg-purple-500' : 'bg-emerald-500') : 'bg-slate-200'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {capas.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            No CAPAs in progress
          </div>
        )}
      </CardContent>
    </Card>
  );
}