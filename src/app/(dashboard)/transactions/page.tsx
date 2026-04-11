import { getTransactions } from "@/app/actions/transactions";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AddExpenseDialog } from "@/components/transactions/AddExpenseDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { TransactionType } from "@prisma/client";

export const metadata = {
  title: "Transactions Ledger | Jewellery ERP",
};

export default async function TransactionsPage() {
  const session = await getServerSession(authOptions);
  
  const dbResult = await getTransactions();
  const transactions: any[] = dbResult.success && dbResult.transactions ? dbResult.transactions : [];
  
  let inwardCash = 0;
  let outwardCash = 0;
  let totalRevenue = 0;

  transactions.forEach((t) => {
    if (t.type === "PAYMENT_RECEIVED" || t.type === "LOAN_REPAID") {
      inwardCash += t.amount;
    } else if (t.type === "LOAN_GIVEN" || t.type === "EXPENSE") {
      outwardCash += t.amount;
    } else if (t.type === "SALE") {
      totalRevenue += t.amount;
      // Note: SALE is revenue on paper. We wait for PAYMENT_RECEIVED for actual cash flow.
    }
  });

  const netCashFlow = inwardCash - outwardCash;

  const getTypeBadge = (type: TransactionType) => {
    switch (type) {
      case "SALE": return <Badge className="bg-blue-500">SALE</Badge>;
      case "PAYMENT_RECEIVED": return <Badge className="bg-green-500">PAYMENT IN</Badge>;
      case "LOAN_REPAID": return <Badge className="bg-emerald-500">LOAN REPAID</Badge>;
      case "LOAN_GIVEN": return <Badge className="bg-orange-500">LOAN GIVEN</Badge>;
      case "EXPENSE": return <Badge variant="destructive">EXPENSE</Badge>;
      default: return <Badge variant="secondary">{type}</Badge>;
    }
  };

  const isPositiveCashflow = (type: string) => {
    return type === "PAYMENT_RECEIVED" || type === "LOAN_REPAID";
  };
  const isNegativeCashflow = (type: string) => {
    return type === "LOAN_GIVEN" || type === "EXPENSE";
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Ledger & Cash Flow</h2>
        <div className="flex items-center space-x-2">
          {session?.user?.id && (
            <AddExpenseDialog userId={session.user.id} />
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Total Inward Cash</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">₹{inwardCash.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">Payments & Loan Repayments</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-600">Total Outward Cash</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₹{outwardCash.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">Expenses & Loans Given</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netCashFlow >= 0 ? "text-green-600" : "text-red-500"}`}>
              {netCashFlow >= 0 ? "+" : "-"}₹{Math.abs(netCashFlow).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Overall Store Surplus vs Deficit</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-600">A/R Revenue (Sales)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">₹{totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">Billed Invoices (Recognized)</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    No transactions found.
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">
                      {format(new Date(t.date), "dd MMM yyyy, hh:mm a")}
                    </TableCell>
                    <TableCell>{getTypeBadge(t.type)}</TableCell>
                    <TableCell>{t.description || "-"}</TableCell>
                    <TableCell>{t.customer?.name || "-"}</TableCell>
                    <TableCell className={`text-right font-bold ${
                      isPositiveCashflow(t.type) ? "text-green-600" : 
                      isNegativeCashflow(t.type) ? "text-red-600" : "text-foreground"
                    }`}>
                      {isPositiveCashflow(t.type) ? "+" : ""}
                      {isNegativeCashflow(t.type) ? "-" : ""}
                      ₹{t.amount.toFixed(2)}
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
