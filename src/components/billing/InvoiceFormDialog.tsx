"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, ShoppingCart, Trash2, Search } from "lucide-react";
import { createInvoice } from "@/app/actions/billing";
import { getCustomersList } from "@/app/actions/customers";
import { getInventoryForBilling } from "@/app/actions/inventory";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type InventoryDropdownItem = {
  id: string;
  name: string;
  sku: string;
  weight: number;
  makingCharges: number;
};

export function InvoiceFormDialog({ inventoryItems }: { inventoryItems?: InventoryDropdownItem[] } = {}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [items, setItems] = useState<Array<{ id: string; inventoryItemId: string; weight: string; makingCharges: string }>>([]);
  const [inventoryList, setInventoryList] = useState<InventoryDropdownItem[]>(inventoryItems || []);
  const [inventorySearch, setInventorySearch] = useState("");
  const [goldRate, setGoldRate] = useState<number | null>(null);
  const router = useRouter();

  // Load customers once when dialog opens
  useEffect(() => {
    if (open) {
      getCustomersList()
        .then((data) => setCustomers(data))
        .catch(() => toast.error("Failed to load customers"));
      fetch("/api/settings/gold-rate")
        .then((res) => res.json())
        .then((data) => {
          if (data?.goldRate !== null && data?.goldRate !== undefined) {
            setGoldRate(Number(data.goldRate));
          }
        })
        .catch(() => toast.error("Failed to load gold rate"));
      // Lazy load inventory list if not provided
      if (inventoryList.length === 0) {
        getInventoryForBilling()
          .then((items) =>
            setInventoryList(
              items.map((it) => ({
                id: it.id,
                name: it.name,
                sku: it.sku,
                weight: it.weight,
                makingCharges: it.makingCharges,
              }))
            )
          )
          .catch(() => toast.error("Failed to load inventory items"));
      }
    }
  }, [open, inventoryList.length]);

  // Derived totals using the current gold rate when available
  const subTotal = useMemo(() => {
    return items.reduce((sum, it) => {
      const baseItem = inventoryList.find((inv) => inv.id === it.inventoryItemId);
      if (!baseItem) return sum;
      const w = parseFloat(it.weight || String(baseItem.weight));
      const mc = parseFloat(it.makingCharges || String(baseItem.makingCharges));
      if (isNaN(w) || isNaN(mc)) return sum;
      const rate = goldRate ?? 0;
      return sum + w * rate + mc;
    }, 0);
  }, [items, inventoryList, goldRate]);

  const gstAmount = useMemo(() => subTotal * 0.03, [subTotal]);
  const grandTotal = useMemo(() => subTotal + gstAmount, [subTotal, gstAmount]);

  const filteredInventory = useMemo(() => {
    const term = inventorySearch.toLowerCase();
    if (!term) return inventoryList;
    return inventoryList.filter((it) =>
      it.name.toLowerCase().includes(term) ||
      it.sku.toLowerCase().includes(term)
    );
  }, [inventorySearch, inventoryList]);

  function addItemRow(inventoryItemId: string) {
    const base = inventoryList.find((i) => i.id === inventoryItemId);
    if (!base) return;
    setItems((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        inventoryItemId,
        weight: String(base.weight ?? ""),
        makingCharges: String(base.makingCharges ?? ""),
      },
    ]);
  }

  function removeItemRow(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedCustomer) {
      toast.error("Please select a customer");
      return;
    }

    if (items.length === 0) {
      toast.error("Add at least one item to the invoice");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.set("customerId", selectedCustomer);

    items.forEach((item, index) => {
      formData.set(`items[${index}][itemId]`, item.inventoryItemId);
      formData.set(`items[${index}][weight]`, item.weight);
      formData.set(`items[${index}][makingCharges]`, item.makingCharges);
    });
    const result = await createInvoice(formData);
    if (result.success) {
      toast.success("Invoice created");
      setOpen(false);
      // Navigate to the new invoice details page
      router.push(`/billing/${result.invoiceId}`);
    } else {
      toast.error(result.error || "Failed to create invoice");
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Create Invoice
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle>Create New Invoice</DialogTitle>
          <DialogDescription>Select a customer, choose items, and the system will generate an invoice number.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="customerId">Customer</Label>
            <Select
              value={selectedCustomer}
              // Cast is safe because we never emit null from our usage
              onValueChange={(val) => setSelectedCustomer(val ?? "")}
              required
            >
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

          {/* Inventory search and add */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1">
                <Search className="w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search inventory by name or SKU"
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  className="h-8"
                />
              </div>
            </div>
            <div className="border rounded-md max-h-40 overflow-y-auto text-sm bg-muted/40">
              {filteredInventory.length === 0 ? (
                <div className="p-3 text-muted-foreground text-center text-xs">No inventory items found.</div>
              ) : (
                filteredInventory.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => addItemRow(item.id)}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-muted text-left"
                  >
                    <div>
                      <div className="font-medium text-xs">{item.name}</div>
                      <div className="text-[10px] text-muted-foreground">SKU: {item.sku}</div>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span>{item.weight}g</span>
                      <span>₹{item.makingCharges.toLocaleString()}</span>
                      <ShoppingCart className="w-3 h-3" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Selected items table */}
          <div className="space-y-2">
            <Label>Invoice Items</Label>
            {items.length === 0 ? (
              <p className="text-xs text-muted-foreground">No items added yet. Click an item from the list above to add.</p>
            ) : (
              <div className="border rounded-md overflow-hidden">
                <div className="grid grid-cols-[2fr_repeat(3,minmax(0,1fr))] gap-2 px-3 py-2 text-[11px] bg-muted/50 font-medium">
                  <span>Item</span>
                  <span className="text-right">Weight (g)</span>
                  <span className="text-right">Making (₹)</span>
                  <span className="text-right">Actions</span>
                </div>
                <div className="max-h-40 overflow-y-auto divide-y">
                  {items.map((row) => {
                    const inv = inventoryList.find((i) => i.id === row.inventoryItemId);
                    return (
                      <div
                        key={row.id}
                        className="grid grid-cols-[2fr_repeat(3,minmax(0,1fr))] gap-2 px-3 py-2 items-center text-xs"
                      >
                        <div>
                          <div className="font-medium">{inv?.name ?? "Item"}</div>
                          <div className="text-[10px] text-muted-foreground">SKU: {inv?.sku}</div>
                        </div>
                        <div className="text-right">
                          <Input
                            type="number"
                            step="0.01"
                            value={row.weight}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((it) =>
                                  it.id === row.id ? { ...it, weight: e.target.value } : it
                                )
                              )
                            }
                            className="h-7 text-right text-[11px]"
                          />
                        </div>
                        <div className="text-right">
                          <Input
                            type="number"
                            step="1"
                            value={row.makingCharges}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((it) =>
                                  it.id === row.id ? { ...it, makingCharges: e.target.value } : it
                                )
                              )
                            }
                            className="h-7 text-right text-[11px]"
                          />
                        </div>
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItemRow(row.id)}
                            className="h-7 w-7 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Totals preview */}
          <div className="border rounded-md p-3 space-y-1 text-sm bg-muted/40">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>₹{subTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">GST (3%)</span>
              <span>₹{gstAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold border-t pt-2 mt-1">
              <span>Total</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" disabled={loading || !selectedCustomer || items.length === 0}>
              {loading ? "Creating..." : "Create Invoice"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
