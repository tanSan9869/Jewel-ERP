/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, ImagePlus } from "lucide-react";
import { createInventoryItem, updateInventoryItem } from "@/app/actions/inventory";
import { toast } from "sonner";

type Props = {
  initialData?: any;
  trigger?: React.ReactElement;
};

export function InventoryFormDialog({ initialData, trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const isEditing = !!initialData;

  const [category, setCategory] = useState("GOLD");
  const [purity, setPurity] = useState("22K");
  const [weight, setWeight] = useState("");
  const [manualMakingCharge, setManualMakingCharge] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [name, setName] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  // Initialize state when initialData changes or dialog opens
  useEffect(() => {
    if (open) {
      if (initialData) {
        setName(initialData.name);
        setCategory(initialData.category);
        setPurity(initialData.purity);
        setWeight(initialData.weight?.toString());
        setManualMakingCharge(initialData.makingCharges?.toString());
        setQuantity(initialData.quantity?.toString() || "1");
        setImageBase64(initialData.imageUrl || null);
      } else {
        setName("");
        setCategory("GOLD");
        setPurity("22K");
        setWeight("");
        setManualMakingCharge("");
        setQuantity("1");
        setImageBase64(null);
      }
    }
  }, [open, initialData]);

  // Auto-calculate making charges for GOLD
  const calculatedMakingCharges = useMemo(() => {
    if (category !== "GOLD" || !weight) return "";
    const w = parseFloat(weight);
    if (isNaN(w)) return "";

    let ratePerGram = 0;
    if (purity === "18K") ratePerGram = 250;
    else if (purity === "20K") ratePerGram = 500;
    else if (purity === "22K") ratePerGram = 750;
    else ratePerGram = 750; // fallback

    return (w * ratePerGram).toString();
  }, [category, purity, weight]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image must be less than 2MB for database storage.");
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    
    // Inject the calculated making charges if it's GOLD
    if (category === "GOLD") {
      formData.set("makingCharges", calculatedMakingCharges);
    }
    
    // Inject image Base64 if any
    if (imageBase64) {
      formData.set("imageUrl", imageBase64);
    }

    let result;
    if (isEditing) {
      result = await updateInventoryItem(initialData.id, formData);
    } else {
      result = await createInventoryItem(formData);
    }

    if (result.success) {
      toast.success(isEditing ? "Item updated successfully." : "Item added successfully.");
      setOpen(false);
    } else {
      toast.error(result.error || "Failed to process item.");
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ? trigger : (
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Add Item
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-106.25 sm:max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Inventory Item" : "Add New Inventory Item"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Modify the item details below." : "Enter item details. Gold making charges are auto-calculated based on purity."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 pt-4">
          
          <div className="space-y-2">
            <Label>Item Image (Optional)</Label>
            <div className="flex items-center space-x-4">
              {imageBase64 ? (
                <img src={imageBase64} alt="Preview" className="w-16 h-16 object-cover rounded-md border" />
              ) : (
                <div className="w-16 h-16 bg-muted rounded-md flex items-center justify-center border border-dashed text-muted-foreground">
                  <ImagePlus className="w-6 h-6" />
                </div>
              )}
              <Input type="file" accept="image/*" onChange={handleImageUpload} className="w-full text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Item Name</Label>
              <Input id="name" name="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Bridal Necklace" required />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select name="category" value={category} onValueChange={(val) => val && setCategory(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GOLD">Gold</SelectItem>
                  <SelectItem value="SILVER">Silver</SelectItem>
                  <SelectItem value="PLATINUM">Platinum</SelectItem>
                  <SelectItem value="DIAMOND">Diamond</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="purity">Purity</Label>
              {category === "GOLD" ? (
                <Select name="purity" value={purity} onValueChange={(val) => val && setPurity(val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Purity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="18K">18K</SelectItem>
                    <SelectItem value="20K">20K</SelectItem>
                    <SelectItem value="22K">22K</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Input id="purity" name="purity" value={purity} onChange={e => setPurity(e.target.value)} placeholder="e.g. 92.5" required />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="weight">Weight (grams)</Label>
              <Input 
                id="weight" 
                name="weight" 
                type="number" 
                step="0.01" 
                required 
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="makingCharges">Making Charges (₹)</Label>
              {category === "GOLD" ? (
                <Input 
                  id="makingChargesAuto" 
                  value={calculatedMakingCharges} 
                  readOnly 
                  className="bg-muted text-muted-foreground font-medium"
                  placeholder="Auto-calculated"
                />
              ) : (
                <Input 
                  id="makingCharges" 
                  name="makingCharges" 
                  type="number" 
                  step="1" 
                  required 
                  value={manualMakingCharge}
                  onChange={(e) => setManualMakingCharge(e.target.value)}
                  placeholder="Manual Input"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input id="quantity" name="quantity" type="number" value={quantity} onChange={e => setQuantity(e.target.value)} min="1" required />
            </div>
          </div>
          
          <div className="pt-4 flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : (isEditing ? "Update Item" : "Save Item")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
