"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateStoreSettings } from "@/app/actions/settings";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function StoreSettingsForm({ initialData }: { initialData: any }) {
  const [isLoading, setIsLoading] = useState(false);
  const [storeName, setStoreName] = useState(initialData?.storeName || "");
  const [address, setAddress] = useState(initialData?.address || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [gstNumber, setGstNumber] = useState(initialData?.gstNumber || "");
  const [policy, setPolicy] = useState(initialData?.policy || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const result = await updateStoreSettings({
      storeName,
      address,
      phone,
      gstNumber,
      policy,
    });

    if (result.success) {
      toast.success("Store Settings saved.");
    } else {
      toast.error(result.error || "Failed to update store settings.");
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Store Information</CardTitle>
          <CardDescription>
            Update your business details. This may appear on client invoices and receipts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Store Name</Label>
            <Input 
              value={storeName} 
              onChange={(e) => setStoreName(e.target.value)} 
              required 
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label>GST Number (Optional)</Label>
              <Input 
                value={gstNumber} 
                onChange={(e) => setGstNumber(e.target.value)} 
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Business Address</Label>
            <Textarea 
              value={address} 
              onChange={(e) => setAddress(e.target.value)} 
              required 
            />
          </div>

          <div className="space-y-2">
            <Label>Store Terms & Policy</Label>
            <Textarea 
              value={policy} 
              onChange={(e) => setPolicy(e.target.value)} 
              rows={4}
              placeholder="Return valid within 7 days. Making charges are non-refundable." 
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Saving changes..." : "Save Settings"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
