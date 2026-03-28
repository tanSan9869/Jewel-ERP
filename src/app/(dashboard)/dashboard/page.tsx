"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { IndianRupee, Wallet, HandCoins, Diamond } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// Dummy data for charts
const salesData = [
  { name: 'Jan', total: 400000 },
  { name: 'Feb', total: 300000 },
  { name: 'Mar', total: 500000 },
  { name: 'Apr', total: 450000 },
  { name: 'May', total: 600000 },
  { name: 'Jun', total: 550000 },
];

export default function DashboardPage() {
  const [goldRate, setGoldRate] = useState("");
  const [goldRateLoading, setGoldRateLoading] = useState(false);
  const [goldRateUpdatedAt, setGoldRateUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings/gold-rate")
      .then((res) => res.json())
      .then((data) => {
        if (data?.goldRate !== null && data?.goldRate !== undefined) {
          setGoldRate(String(data.goldRate));
        }
        if (data?.updatedAt) {
          setGoldRateUpdatedAt(data.updatedAt);
        }
      })
      .catch(() => {
        toast.error("Failed to load gold rate");
      });
  }, []);

  async function handleGoldRateSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rate = Number(goldRate);
    if (!Number.isFinite(rate) || rate <= 0) {
      console.error("[gold-rate] Invalid input", goldRate);
      toast.error("Enter a valid gold rate");
      return;
    }

    setGoldRateLoading(true);
    try {
      const response = await fetch("/api/settings/gold-rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goldRate: rate }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data?.error || "Failed to update gold rate");
      }

      const data = await response.json();
      setGoldRate(String(data.goldRate));
      setGoldRateUpdatedAt(data.updatedAt ?? null);
      console.log("[gold-rate] Saved", data);
      toast.success("Gold rate updated");
    } catch (error) {
      console.error("[gold-rate] Save failed", error);
      toast.error((error as Error).message || "Failed to update gold rate");
    } finally {
      setGoldRateLoading(false);
    }
  }

  return (
    <div className="flex-1 space-y-4">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
      </div>

      {/* Gold Rate Settings */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Today&apos;s Gold Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGoldRateSave} className="flex flex-col md:flex-row md:items-end gap-3">
            <div className="flex-1">
              <label className="text-sm text-muted-foreground">Rate per gram (INR)</label>
              <Input
                type="number"
                step="0.01"
                value={goldRate}
                onChange={(e) => setGoldRate(e.target.value)}
                placeholder="e.g. 7150"
                className="mt-1"
                required
              />
              {goldRateUpdatedAt && (
                <p className="text-xs text-muted-foreground mt-1">
                  Last updated: {new Date(goldRateUpdatedAt).toLocaleString()}
                </p>
              )}
            </div>
            <Button type="submit" disabled={goldRateLoading} className="md:w-40">
              {goldRateLoading ? "Saving..." : "Save Rate"}
            </Button>
          </form>
        </CardContent>
      </Card>
      
      {/* KPI Widgets */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Today's Sales
            </CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹42,500</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from yesterday
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Udhari
            </CardTitle>
            <Wallet className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">₹1,25,000</div>
            <p className="text-xs text-muted-foreground">
              From 12 customers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Girvi
            </CardTitle>
            <HandCoins className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">₹85,000</div>
            <p className="text-xs text-muted-foreground">
              5 items pledged
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Inventory Value
            </CardTitle>
            <Diamond className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-500">₹45,00,000</div>
            <p className="text-xs text-muted-foreground">
              Based on current gold rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sales Trend (Monthly)</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#888888" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value / 1000}k`} />
                  <Tooltip />
                  <Line type="monotone" dataKey="total" stroke="#8884d8" strokeWidth={2} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Revenue Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'Cash', value: 400 },
                  { name: 'UPI', value: 300 },
                  { name: 'Card', value: 200 },
                  { name: 'Udhari', value: 100 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
