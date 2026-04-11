import { prisma } from "@/lib/prisma";
import { getInvoices } from "@/app/actions/billing";
import { InvoiceFormDialog } from "@/components/billing/InvoiceFormDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

export const metadata = {
  title: "Billing | Jewellery ERP",
};

export default async function BillingPage() {
  const session = await getServerSession(authOptions);
  
  const [invoices, customers, inventoryItems] = await Promise.all([
    getInvoices(),
    prisma.customer.findMany({ select: { id: true, name: true } }),
    prisma.inventoryItem.findMany({ 
      where: { quantity: { gt: 0 } },
      select: { id: true, name: true, sku: true, makingCharges: true, weight: true }
    }),
  ]);

  const totalSales = invoices.reduce((acc, inv) => acc + inv.totalAmount + inv.gstAmount, 0);
  const pendingPaymentsAmount = invoices
    .filter(i => i.status !== "PAID")
    .reduce((acc, inv) => acc + inv.totalAmount + inv.gstAmount, 0);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Billing & Invoices</h2>
        <div className="flex items-center space-x-2">
          {session?.user?.id && (
            <InvoiceFormDialog 
              customers={customers} 
              inventoryItems={inventoryItems} 
              userId={session.user.id} 
            />
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalSales.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invoices.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              ₹{pendingPaymentsAmount.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    No invoices found.
                  </TableCell>
                </TableRow>
              ) : (
                invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>{invoice.customer.name}</TableCell>
                    <TableCell>{format(new Date(invoice.createdAt), "dd MMM yyyy")}</TableCell>
                    <TableCell>
                      <Badge variant={invoice.status === "PAID" ? "default" : "secondary"}>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      ₹{(invoice.totalAmount + invoice.gstAmount).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Link href={`/billing/${invoice.id}`}>
                        <Button variant="ghost" size="icon">
                          <FileText className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
