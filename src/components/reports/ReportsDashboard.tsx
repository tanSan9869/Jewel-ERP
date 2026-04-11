"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

const COLORS = ['#FFD700', '#C0C0C0', '#B9F2FF', '#eab308', '#8884d8'];

export function ReportsDashboard({ reportsData }: { reportsData: any }) {
  if (!reportsData || !reportsData.success) {
    return <div>Failed to load reports data.</div>;
  }

  const { inventoryPieData, cashflowChartData, totalUdhariRisk, totalGirviRisk } = reportsData;

  const totalNetRisk = totalUdhariRisk + totalGirviRisk;

  return (
    <div className="space-y-6">
      {/* Top Level Risk Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overarching Risk (Open Credits)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">₹{totalNetRisk.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">Total pending cash from clients</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Udhari Outstanding Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">₹{totalUdhariRisk.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Girvi Principal Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">₹{totalGirviRisk.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Cash Flow Chart */}
        <Card className="col-span-1 border-border">
          <CardHeader>
            <CardTitle>Cash Flow History</CardTitle>
            <CardDescription>Inward vs Outward cash timeline</CardDescription>
          </CardHeader>
          <CardContent className="h-80 mt-4">
            {cashflowChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashflowChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorInward" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorOutward" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                  <XAxis dataKey="date" tick={{fontSize: 12}} />
                  <YAxis tick={{fontSize: 12}} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', backgroundColor: '#1f2937', color: '#fff' }} />
                  <Legend />
                  <Area type="monotone" dataKey="Inward" stroke="#10b981" fillOpacity={1} fill="url(#colorInward)" />
                  <Area type="monotone" dataKey="Outward" stroke="#ef4444" fillOpacity={1} fill="url(#colorOutward)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No cashflow data available.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inventory Distribution */}
        <Card className="col-span-1 border-border">
          <CardHeader>
            <CardTitle>Inventory Distribution</CardTitle>
            <CardDescription>Stock breakdown by pieces</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            {inventoryPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={inventoryPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {inventoryPieData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', backgroundColor: '#1f2937', color: '#fff' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No inventory data available.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
