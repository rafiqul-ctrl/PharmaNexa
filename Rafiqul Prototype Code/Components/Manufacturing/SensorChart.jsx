import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from "recharts";
import { Thermometer, Droplets, Gauge, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default function SensorChart({ readings, sensorType, title, unit, minThreshold, maxThreshold }) {
  const getSensorIcon = () => {
    const icons = {
      temperature: Thermometer,
      humidity: Droplets,
      pressure: Gauge
    };
    return icons[sensorType] || Thermometer;
  };

  const SensorIcon = getSensorIcon();

  const chartData = readings.slice(-20).map((r, idx) => ({
    time: r.timestamp ? format(new Date(r.timestamp), "HH:mm") : `T${idx}`,
    value: r.value,
    isOutOfRange: r.is_out_of_range
  }));

  const latestReading = readings[readings.length - 1];
  const isCurrentOutOfRange = latestReading?.is_out_of_range;

  const getStatusColor = () => {
    if (isCurrentOutOfRange) return "text-red-600";
    return "text-emerald-600";
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${isCurrentOutOfRange ? 'bg-red-100' : 'bg-slate-100'}`}>
              <SensorIcon className={`w-4 h-4 ${isCurrentOutOfRange ? 'text-red-500' : 'text-slate-500'}`} />
            </div>
            <CardTitle className="text-base font-semibold">{title}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {isCurrentOutOfRange && (
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                <AlertTriangle className="w-3 h-3 mr-1" />
                Out of Range
              </Badge>
            )}
            <div className="text-right">
              <p className={`text-2xl font-bold ${getStatusColor()}`}>
                {latestReading?.value?.toFixed(1)}{unit}
              </p>
              <p className="text-xs text-slate-500">
                Range: {minThreshold} - {maxThreshold}{unit}
              </p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id={`gradient-${sensorType}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={isCurrentOutOfRange ? "#ef4444" : "#10b981"} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={isCurrentOutOfRange ? "#ef4444" : "#10b981"} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10 }} 
                stroke="#94a3b8"
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 10 }} 
                stroke="#94a3b8"
                tickLine={false}
                domain={[minThreshold - 5, maxThreshold + 5]}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <ReferenceLine y={minThreshold} stroke="#f59e0b" strokeDasharray="5 5" />
              <ReferenceLine y={maxThreshold} stroke="#f59e0b" strokeDasharray="5 5" />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke={isCurrentOutOfRange ? "#ef4444" : "#10b981"}
                strokeWidth={2}
                fill={`url(#gradient-${sensorType})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}