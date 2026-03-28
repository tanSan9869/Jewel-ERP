import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { format } from "date-fns";
import { Invoice, InvoiceStatus } from "@prisma/client";
import { InvoiceFormDialog } from "@/components/billing/InvoiceFormDialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search } from "lucide-react";

// Server component – fetch invoices
export const dynamic = "force-dynamic"; // ensure fresh data on each request

type InvoiceWithRelations = Invoice & {
  customer: { name: string } | null;
  user: { name: string } | null;
};

export default async function BillingPage() {
  // Fetch invoices with related customer and user
  const invoices: InvoiceWithRelations[] = await prisma.invoice.findMany({
    include: {
      customer: true,
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const todaySales = invoices
    .filter((inv) => inv.createdAt >= startOfDay)
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const pendingAmount = invoices
    .filter((inv) => inv.status !== "PAID")
    .reduce((sum, inv) => sum + inv.totalAmount, 0);

  const totalInvoices = invoices.length;

  return (
    <section className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">Billing</h1>
          <p className="text-muted-foreground text-sm">Create and manage customer invoices.</p>
        </div>
        <InvoiceFormDialog />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Today&apos;s Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{todaySales.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{pendingAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalInvoices}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and table */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 max-w-xs">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by invoice number or customer..."
              className="h-8"
              name="invoiceSearch"
            />
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-xs text-muted-foreground">Status</span>
            <Select name="statusFilter" defaultValue="ALL">
              <SelectTrigger className="h-8 w-[140px]">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="PARTIAL">Partial</SelectItem>
                <SelectItem value="UNPAID">Unpaid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* NOTE: Filters are currently client-driven; for now we render all and leave UI elements for future enhancement. */}
        {invoices.length === 0 ? (
          <p className="text-muted-foreground text-sm">No invoices found.</p>
        ) : (
          <div className="rounded-md border overflow-hidden">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">#</th>
                  <th className="p-2 text-left">Invoice #</th>
                  <th className="p-2 text-left">Customer</th>
                  <th className="p-2 text-left">Created By</th>
                  <th className="p-2 text-right">Amount (₹)</th>
                  <th className="p-2 text-left">Status</th>
                  <th className="p-2 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv, idx) => (
                  <tr key={inv.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="p-2 align-middle">{idx + 1}</td>
                    <td className="p-2 align-middle font-mono text-xs">{inv.invoiceNumber}</td>
                    <td className="p-2 align-middle">
                      <Link href={`/billing/${inv.id}`} className="text-primary hover:underline">
                        {inv.customer?.name}
                      </Link>
                    </td>
                    <td className="p-2 align-middle">{inv.user?.name ?? "-"}</td>
                    <td className="p-2 align-middle text-right">{inv.totalAmount.toLocaleString()}</td>
                    <td className="p-2 align-middle capitalize">{inv.status.toLowerCase()}</td>
                    <td className="p-2 align-middle">{format(inv.createdAt, "PPP p")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
