"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Plus, Trash2, Search } from "lucide-react";
import { createInvoice } from "@/app/actions/billing";
import { useRouter } from "next/navigation";

type CustomItem = {
  inventoryItemId: string;
  weight: number;
  makingCharges: number;
  goldRate: number;
  amount: number;
};

export function InvoiceFormDialog({
  customers,
  inventoryItems,
  userId,
}: {
  customers: { id: string; name: string }[];
  inventoryItems: { id: string; name: string; sku: string; makingCharges: number; weight: number }[];
  userId: string;
}) {
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState<CustomItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Selected item state
  const [selectedItemId, setSelectedItemId] = useState("");
  const [currentGoldRate, setCurrentGoldRate] = useState(7000); // Default gold rate per gram
  const [currentMakingCharges, setCurrentMakingCharges] = useState(0);
  const [currentWeight, setCurrentWeight] = useState(0);

  const handleSelectItem = (id: string) => {
    const item = inventoryItems.find((i) => i.id === id);
    if (item) {
      setSelectedItemId(id);
      setCurrentMakingCharges(item.makingCharges);
      setCurrentWeight(item.weight);
    }
  };

  const handleAddItem = () => {
    if (!selectedItemId) {
      toast.error("Please select an item to add.");
      return;
    }
    const amount = (currentWeight * currentGoldRate) + currentMakingCharges;
    setItems((prev) => [
      ...prev,
      {
        inventoryItemId: selectedItemId,
        weight: currentWeight,
        makingCharges: currentMakingCharges,
        goldRate: currentGoldRate,
        amount,
      },
    ]);
    setSelectedItemId("");
    setCurrentWeight(0);
    setCurrentMakingCharges(0);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((acc, item) => acc + item.amount, 0);
  const gstAmount = totalAmount * 0.03; // Default 3% GST
  const grandTotal = totalAmount + gstAmount;

  const handleSubmit = async () => {
    if (!customerId) {
      toast.error("Please select a customer.");
      return;
    }
    if (items.length === 0) {
      toast.error("Please add at least one item.");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        customerId,
        userId,
        items: items.map((i) => ({
          itemId: i.inventoryItemId,
          weight: i.weight,
          makingCharges: i.makingCharges,
          goldRate: i.goldRate,
          amount: i.amount,
        })),
        totalAmount,
        gstAmount,
      };

      const res = await createInvoice(payload);
      if (res.success && res.invoice) {
        toast.success("Invoice created successfully");
        setOpen(false);
        router.push(`/billing/${res.invoice.id}`);
      } else {
        toast.error("Failed to create invoice: " + res.error);
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button>Create Invoice</Button>} />
      <DialogContent className="max-w-4xl h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Invoice</DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col space-y-1.5">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={(val) => setCustomerId(val || "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Customer" />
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
            <div className="flex flex-col space-y-1.5">
              <Label>Global Gold Rate (₹ / gram)</Label>
              <Input
                type="number"
                value={currentGoldRate}
                onChange={(e) => setCurrentGoldRate(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="border p-4 rounded-md space-y-4">
            <h3 className="font-semibold border-b pb-2">Add Item</h3>
            <div className="grid grid-cols-4 gap-4 items-end">
              <div className="flex flex-col space-y-1.5 col-span-2">
                <Label>Inventory Item</Label>
                <Select value={selectedItemId} onValueChange={(val) => handleSelectItem(val || "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Search Item by Name/SKU" />
                  </SelectTrigger>
                  <SelectContent>
                    {inventoryItems.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} ({item.sku}) - {item.weight}g
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label>Weight (g)</Label>
                <Input
                  type="number"
                  value={currentWeight}
                  onChange={(e) => setCurrentWeight(Number(e.target.value))}
                />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label>Making Chg.</Label>
                <Input
                  type="number"
                  value={currentMakingCharges}
                  onChange={(e) => setCurrentMakingCharges(Number(e.target.value))}
                />
              </div>
            </div>
            <Button type="button" variant="secondary" onClick={handleAddItem}>
              <Plus className="mr-2 h-4 w-4" /> Add to Invoice
            </Button>
          </div>

          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Gold Rate</TableHead>
                  <TableHead className="text-right">Making Chg.</TableHead>
                  <TableHead className="text-right">Amount (₹)</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No items added
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, index) => {
                    const invItem = inventoryItems.find((i) => i.id === item.inventoryItemId);
                    return (
                      <TableRow key={index}>
                        <TableCell>{invItem?.name}</TableCell>
                        <TableCell className="text-right">{item.weight}g</TableCell>
                        <TableCell className="text-right">{item.goldRate}</TableCell>
                        <TableCell className="text-right">{item.makingCharges}</TableCell>
                        <TableCell className="text-right">{item.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(index)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end pt-4">
            <div className="w-64 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal:</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-muted-foreground">GST (3%):</span>
                <span>₹{gstAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2">
                <span>Grand Total:</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t pt-4 space-x-2">
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Invoice"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
