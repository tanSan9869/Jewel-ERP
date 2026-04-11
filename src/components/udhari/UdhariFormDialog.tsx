"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createUdhariAccount } from "@/app/actions/udhari";
import { toast } from "sonner";

export function UdhariFormDialog({ customers }: { customers: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  

  const [customerId, setCustomerId] = useState("");
  const [initialAmount, setInitialAmount] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !initialAmount) return;

    setIsLoading(true);
    const result = await createUdhariAccount({
      customerId,
      initialAmount: parseFloat(initialAmount),
    });

    if (result.success) {
      toast.success("Udhari account created successfully.");
      setOpen(false);
      setCustomerId("");
      setInitialAmount("");
    } else {
      toast.error(result.error || "Failed to create account.");
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button>Give New Udhari</Button>} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Udhari Account</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer">Customer</Label>
            <Select value={customerId} onValueChange={setCustomerId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a customer" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Initial Credit Amount (₹)</Label>
            <Input 
              id="amount" 
              type="number" 
              step="0.01" 
              value={initialAmount} 
              onChange={(e) => setInitialAmount(e.target.value)} 
              required 
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Saving..." : "Create Udhari Account"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
