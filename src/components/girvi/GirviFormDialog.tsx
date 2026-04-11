"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createGirviAccount } from "@/app/actions/girvi";
import { toast } from "sonner";
import { Customer } from "@prisma/client";

export function GirviFormDialog({ customers, userId }: { customers: Pick<Customer, "id" | "name">[], userId: string }) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  

  const [customerId, setCustomerId] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [weight, setWeight] = useState("");
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !itemDescription || !weight || !loanAmount || !interestRate || !startDate || !dueDate) return;

    setIsLoading(true);
    const result = await createGirviAccount({
      customerId,
      itemDescription,
      weight: parseFloat(weight),
      loanAmount: parseFloat(loanAmount),
      interestRate: parseFloat(interestRate),
      startDate,
      dueDate,
      userId,
    });

    if (result.success) {
      toast.success("Girvi account created safely.");
      setOpen(false);
      // Reset
      setCustomerId("");
      setItemDescription("");
      setWeight("");
      setLoanAmount("");
      setInterestRate("");
      setDueDate("");
    } else {
      toast.error(result.error || "Failed to create account.");
    }
    setIsLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button>Give New Loan</Button>} />
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Girvi Loan</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Customer</Label>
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
            <Label>Item Description</Label>
            <Input 
              value={itemDescription} 
              onChange={(e) => setItemDescription(e.target.value)} 
              placeholder="e.g. Gold Necklace 22k" 
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Weight (g)</Label>
              <Input 
                type="number" step="0.01" 
                value={weight} onChange={(e) => setWeight(e.target.value)} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label>Loan Amount (₹)</Label>
              <Input 
                type="number" step="0.01" 
                value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} 
                required 
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Monthly Interest Rate (%)</Label>
            <Input 
              type="number" step="0.01" 
              value={interestRate} onChange={(e) => setInterestRate(e.target.value)} 
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input 
                type="date" 
                value={startDate} onChange={(e) => setStartDate(e.target.value)} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input 
                type="date" 
                value={dueDate} onChange={(e) => setDueDate(e.target.value)} 
                required 
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Saving..." : "Create Loan"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
