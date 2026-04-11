import { getUdhariAccounts } from "@/app/actions/udhari";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { UdhariFormDialog } from "@/components/udhari/UdhariFormDialog";
import { AddPaymentDialog } from "@/components/udhari/AddPaymentDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export const metadata = {
  title: "Udhari | Jewellery ERP",
};

export default async function UdhariPage() {
  const session = await getServerSession(authOptions);
  
  const [dbResult, customers] = await Promise.all([
    getUdhariAccounts(),
    prisma.customer.findMany({ select: { id: true, name: true } })
  ]);
  
  const accounts: any[] = dbResult.success && dbResult.accounts ? dbResult.accounts : [];
  
  const totalOutstanding = accounts.reduce((acc, account) => acc + account.balance, 0);
  const activeAccounts = accounts.filter(a => a.status === "ACTIVE");

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Udhari (Credit)</h2>
        <div className="flex items-center space-x-2">
          {session?.user?.id && (
            <UdhariFormDialog customers={customers} />
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">₹{totalOutstanding.toFixed(2)}</div>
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
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Closed Accounts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accounts.length - activeAccounts.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Credit Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Creation Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total Credit</TableHead>
                <TableHead className="text-right">Remaining Balance</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    No active Udhari accounts.
                  </TableCell>
                </TableRow>
              ) : (
                accounts.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell className="font-medium">{account.customer?.name}</TableCell>
                    <TableCell>{format(new Date(account.createdAt), "dd MMM yyyy")}</TableCell>
                    <TableCell>
                      <Badge variant={account.status === "ACTIVE" ? "destructive" : "secondary"}>
                        {account.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">₹{account.totalCredit.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-bold text-red-500">
                      ₹{account.balance.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      {account.status === "ACTIVE" && session?.user?.id && (
                        <AddPaymentDialog accountId={account.id} userId={session.user.id} />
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
