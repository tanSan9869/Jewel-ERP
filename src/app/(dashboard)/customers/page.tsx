import { prisma } from "@/lib/prisma";
import { CustomerTable } from "@/components/customers/CustomerTable";
import { CustomerFormDialog } from "@/components/customers/CustomerFormDialog";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Customers | Jewel ERP",
};

export default async function CustomersPage() {
  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Customer Directory</h2>
        <CustomerFormDialog trigger={<Button><Users className="mr-2 h-4 w-4" />Add Customer</Button>} />
      </div>

      <CustomerTable items={customers} />
    </div>
  );
}
