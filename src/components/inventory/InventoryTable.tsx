/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Trash2, Edit } from "lucide-react";
import { deleteInventoryItem } from "@/app/actions/inventory";
import { toast } from "sonner";
import { InventoryItem } from "@prisma/client";
import { InventoryFormDialog } from "./InventoryFormDialog";

export function InventoryTable({ items }: { items: InventoryItem[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function handleDelete(id: string) {
    if (confirm("Are you sure you want to delete this specific item?")) {
      const result = await deleteInventoryItem(id);
      if (result.success) {
        toast.success("Item deleted permanently.");
      } else {
        toast.error(result.error || "Failed to delete item.");
      }
    }
  }

  // Helper for rendering badges
  const getCategoryBadgeColor = (cat: string) => {
    switch (cat) {
      case "GOLD": return "bg-amber-100 text-amber-800 hover:bg-amber-100";
      case "SILVER": return "bg-slate-100 text-slate-800 hover:bg-slate-100";
      case "PLATINUM": return "bg-zinc-200 text-zinc-900 hover:bg-zinc-200";
      case "DIAMOND": return "bg-blue-100 text-blue-800 hover:bg-blue-100";
      default: return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    }
  };

  return (
    <div className="space-y-4 pt-6 mt-4">
      <div className="flex items-center space-x-2">
        <Search className="text-muted-foreground w-4 h-4 ml-1" />
        <Input
          placeholder="Filter products by name or SKU..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm ml-2 outline-none focus-visible:ring-0"
        />
      </div>

      <div className="rounded-md border p-1 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Image</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Item Name</TableHead>
              <TableHead>Purity</TableHead>
              <TableHead>Weight</TableHead>
              <TableHead>Making Chg.</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center h-24 text-muted-foreground">
                  No inventory items found. Add one above!
                </TableCell>
              </TableRow>
            ) : (
              filteredItems.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/50 cursor-default">
                  <TableCell className="font-mono text-xs">{item.sku}</TableCell>
                  <TableCell>
                    {item.imageUrl ? (
                      <button 
                        onClick={() => setEnlargedImage(item.imageUrl!)}
                        className="transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary rounded-md"
                      >
                        <img 
                          src={item.imageUrl} 
                          alt={item.name} 
                          className="w-10 h-10 object-cover border rounded-md cursor-zoom-in" 
                        />
                      </button>
                    ) : (
                      <div className="w-10 h-10 bg-muted border rounded-md" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getCategoryBadgeColor(item.category)}>
                      {item.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.purity}</TableCell>
                  <TableCell>{item.weight}g</TableCell>
                  <TableCell>₹{item.makingCharges.toLocaleString()}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <InventoryFormDialog 
                      initialData={item}
                      trigger={
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 mr-1"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      }
                    />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!enlargedImage} onOpenChange={(open) => !open && setEnlargedImage(null)}>
        <DialogContent className="max-w-3xl p-1 bg-transparent border-none shadow-none flex items-center justify-center">
          {enlargedImage && (
            <img 
              src={enlargedImage} 
              alt="Enlarged" 
              className="max-h-[85vh] w-auto object-contain rounded-md" 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
