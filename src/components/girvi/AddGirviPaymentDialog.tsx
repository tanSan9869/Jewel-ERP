"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { addGirviPayment } from "@/app/actions/girvi";
import { toast } from "sonner";

export function AddGirviPaymentDialog({ accountId, userId }: { accountId: string; userId: string }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  

  const [amount, setAmount] = useState("");
  const [isPrincipal, setIsPrincipal] = useState(false);
  const [method, setMethod] = useState<"CASH" | "CARD" | "UPI" | "BANK_TRANSFER">("CASH");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;

    setIsLoading(true);
    const result = await addGirviPayment({
      accountId,
      amount: parseFloat(amount),
      isPrincipal,
      method,
      userId,
    });

    if (result.success) {
      toast.success("Payment recorded successfully.");
      setOpen(false);
      setAmount("");
      setIsPrincipal(false);
      setMethod("CASH");
    } else {
      toast.error(result.error || "Failed to record payment.");
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm">Add Payment</Button>} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record Repayment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Payment Amount (₹)</Label>
            <Input 
              type="number" 
              step="0.01" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)} 
              required 
            />
          </div>
          
          <div className="space-y-2">
            <Label>Payment Method</Label>
            <Select value={method} onValueChange={(val: any) => setMethod(val)}>
              <SelectTrigger>
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CASH">Cash</SelectItem>
                <SelectItem value="UPI">UPI</SelectItem>
                <SelectItem value="CARD">Card</SelectItem>
                <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2 pt-2 border-t">
            <Checkbox 
              id="principal" 
              checked={isPrincipal} 
              onCheckedChange={(checked) => setIsPrincipal(checked === true)} 
            />
            <div className="grid gap-1.5 leading-none">
              <label
                htmlFor="principal"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Principal Repayment
              </label>
              <p className="text-sm text-muted-foreground">
                Check this if the customer is paying down the core loan amount. Uncheck for interest payments.
              </p>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Saving..." : "Record Payment"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
