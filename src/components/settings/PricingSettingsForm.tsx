"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePricingSettings } from "@/app/actions/settings";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function PricingSettingsForm({ initialData }: { initialData: any }) {
  const [isLoading, setIsLoading] = useState(false);
  const [goldRate, setGoldRate] = useState(initialData?.goldRate?.toString() || "0");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const result = await updatePricingSettings(parseFloat(goldRate));

    if (result.success) {
      toast.success("Global Gold Rate updated successfully.");
    } else {
      toast.error(result.error || "Failed to update pricing.");
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Commodity Pricing</CardTitle>
          <CardDescription>
            This affects the default rate selected when generating new customer invoices.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Today's Gold Rate (₹ / gram)</Label>
            <Input 
              type="number" 
              step="0.01" 
              value={goldRate} 
              onChange={(e) => setGoldRate(e.target.value)} 
              required 
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isLoading} variant="secondary">
            {isLoading ? "Saving..." : "Update Rate"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
