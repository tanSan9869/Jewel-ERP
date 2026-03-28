import { prisma } from "@/lib/prisma";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { InventoryFormDialog } from "@/components/inventory/InventoryFormDialog";
import { Diamond } from "lucide-react";

export const metadata = {
  title: "Inventory Management | Jewel ERP",
};

export default async function InventoryPage() {
  // Fetch data natively server-side
  const inventoryItems = await prisma.inventoryItem.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Inventory Stock</h2>
          <p className="text-muted-foreground flex items-center space-x-1 mt-1">
            <Diamond className="w-4 h-4 text-primary" />
            <span>Manage your rings, necklaces, brackets, and gold items here.</span>
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {/* Add Item form trigger */}
          <InventoryFormDialog />
        </div>
      </div>

      {/* Renders the interactive client-side Table */}
      <InventoryTable items={inventoryItems} />
    </div>
  );
}
