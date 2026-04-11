import { getGirviAccounts } from "@/app/actions/girvi";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { GirviFormDialog } from "@/components/girvi/GirviFormDialog";
import { AddGirviPaymentDialog } from "@/components/girvi/AddGirviPaymentDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export const metadata = {
  title: "Girvi (Loans) | Jewellery ERP",
};

export default async function GirviPage() {
  const session = await getServerSession(authOptions);
  
  const [dbResult, customers] = await Promise.all([
    getGirviAccounts(),
    prisma.customer.findMany({ select: { id: true, name: true } })
  ]);
  
  const accounts: any[] = dbResult.success && dbResult.accounts ? dbResult.accounts : [];
  
  const activeAccounts = accounts.filter(a => a.status === "ACTIVE");
  const totalLoanAmount = activeAccounts.reduce((acc, account) => acc + account.loanAmount, 0);
  
  // Calculate total interest collected from all payments across all accounts where isPrincipal == false
  let totalInterestCollected = 0;
  accounts.forEach(account => {
    account.payments.forEach((payment: any) => {
      if (!payment.isPrincipal) {
        totalInterestCollected += payment.amount;
      }
    });
  });

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Girvi (Pawn Loans)</h2>
        <div className="flex items-center space-x-2">
          {session?.user?.id && (
            <GirviFormDialog customers={customers} userId={session.user.id} />
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Disbursed (Active)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">₹{totalLoanAmount.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Interest Collected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{totalInterestCollected.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Accounts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAccounts.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Girvi Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Current Principal</TableHead>
                <TableHead>Interest</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24">
                    No active Girvi accounts.
                  </TableCell>
                </TableRow>
              ) : (
                accounts.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell className="font-medium">{account.customer?.name}</TableCell>
                    <TableCell>
                      {account.itemDescription}
                      <span className="block text-xs text-muted-foreground">{account.weight}g</span>
                    </TableCell>
                    <TableCell className="font-bold">
                      ₹{account.loanAmount.toFixed(2)}
                    </TableCell>
                    <TableCell>{account.interestRate}% / mo</TableCell>
                    <TableCell>{format(new Date(account.dueDate), "dd MMM yyyy")}</TableCell>
                    <TableCell>
                      <Badge variant={account.status === "ACTIVE" ? "destructive" : "secondary"}>
                        {account.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {account.status === "ACTIVE" && session?.user?.id && (
                        <AddGirviPaymentDialog accountId={account.id} userId={session.user.id} />
                      )}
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
