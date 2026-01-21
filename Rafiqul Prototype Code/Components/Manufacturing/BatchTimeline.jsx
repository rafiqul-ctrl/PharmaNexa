import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Layers, 
  Scale, 
  Beaker, 
  Cog, 
  Pill, 
  Paintbrush, 
  Package, 
  CheckCircle,
  Clock,
  AlertTriangle
} from "lucide-react";
import { format } from "date-fns";

const BATCH_STAGES = [
  { key: "weighing", label: "Weighing", icon: Scale },
  { key: "mixing", label: "Mixing", icon: Beaker },
  { key: "granulation", label: "Granulation", icon: Cog },
  { key: "compression", label: "Compression", icon: Pill },
  { key: "coating", label: "Coating", icon: Paintbrush },
  { key: "packaging", label: "Packaging", icon: Package },
  { key: "qa_release", label: "QA Release", icon: CheckCircle },
  { key: "completed", label: "Completed", icon: CheckCircle }
];

export default function BatchTimeline({ batches }) {
  const getStageIndex = (stage) => {
    return BATCH_STAGES.findIndex(s => s.key === stage);
  };

  const getStageProgress = (stage) => {
    const index = getStageIndex(stage);
    return ((index + 1) / BATCH_STAGES.length) * 100;
  };

  const getStatusBadge = (status) => {
    const styles = {
      in_progress: "bg-blue-100 text-blue-700 border-blue-200",
      on_hold: "bg-amber-100 text-amber-700 border-amber-200",
      released: "bg-emerald-100 text-emerald-700 border-emerald-200",
      rejected: "bg-red-100 text-red-700 border-red-200"
    };
    return styles[status] || styles.in_progress;
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-500" />
          <CardTitle className="text-lg font-semibold">Active Batches</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {batches.map((batch) => {
          const currentStageIndex = getStageIndex(batch.stage);
          return (
            <div 
              key={batch.id} 
              className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm font-semibold text-slate-700">{batch.batch_id}</span>
                    <Badge variant="outline" className={`text-xs ${getStatusBadge(batch.status)}`}>
                      {batch.status?.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-500">{batch.product_sku}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-700">
                    Yield: {batch.yield_percentage?.toFixed(1)}%
                  </p>
                  {batch.deviation_count > 0 && (
                    <div className="flex items-center gap-1 text-amber-600 text-xs mt-1">
                      <AlertTriangle className="w-3 h-3" />
                      {batch.deviation_count} deviation(s)
                    </div>
                  )}
                </div>
              </div>

              {/* Stage Timeline */}
              <div className="flex items-center gap-1 mb-2">
                {BATCH_STAGES.map((stage, idx) => {
                  const isComplete = idx < currentStageIndex;
                  const isCurrent = idx === currentStageIndex;
                  const StageIcon = stage.icon;
                  return (
                    <div key={stage.key} className="flex-1 flex flex-col items-center">
                      <div 
                        className={`w-6 h-6 rounded-full flex items-center justify-center mb-1 ${
                          isComplete 
                            ? 'bg-emerald-500 text-white' 
                            : isCurrent 
                              ? 'bg-blue-500 text-white animate-pulse' 
                              : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        <StageIcon className="w-3 h-3" />
                      </div>
                      <div 
                        className={`h-1 w-full rounded ${
                          isComplete ? 'bg-emerald-500' : isCurrent ? 'bg-blue-500' : 'bg-slate-200'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Current Stage Label */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Current Stage</span>
                <span className="font-medium text-slate-700 capitalize">
                  {batch.stage?.replace("_", " ")}
                </span>
              </div>

              {/* Time Info */}
              {batch.expected_completion && (
                <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                  <Clock className="w-3 h-3" />
                  Expected: {format(new Date(batch.expected_completion), "MMM d, h:mm a")}
                </div>
              )}
            </div>
          );
        })}
        {batches.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            No active batches
          </div>
        )}
      </CardContent>
    </Card>
  );
}