"use server";

import { prisma } from "@/lib/prisma";

export async function getDashboardReports() {
  try {
    // 1. Fetch Inventory Data (grouped by category string)
    const inventoryItems = await prisma.inventoryItem.findMany();
    const inventoryMetrics: Record<string, number> = {};
    inventoryItems.forEach((item) => {
      inventoryMetrics[item.category] = (inventoryMetrics[item.category] || 0) + item.quantity;
    });

    const inventoryPieData = Object.keys(inventoryMetrics).map((key) => ({
      name: key,
      value: inventoryMetrics[key],
    }));

    // 2. Fetch Active Udhari and Girvi for Risk cards
    const udhariAccounts = await prisma.udhariAccount.findMany({ where: { status: "ACTIVE" } });
    const totalUdhariRisk = udhariAccounts.reduce((acc, account) => acc + account.balance, 0);

    const girviAccounts = await prisma.girviAccount.findMany({ where: { status: "ACTIVE" } });
    const totalGirviRisk = girviAccounts.reduce((acc, account) => acc + account.loanAmount, 0);

    // 3. Fetch Transactions for line chart (cash flow over time)
    const transactions = await prisma.transaction.findMany({
      orderBy: { date: "asc" }, // Oldest to newest
    });

    const cashflowMap: Record<string, { inward: number; outward: number }> = {};

    transactions.forEach((tx) => {
      const dateStr = new Date(tx.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });

      if (!cashflowMap[dateStr]) {
        cashflowMap[dateStr] = { inward: 0, outward: 0 };
      }

      if (tx.type === "PAYMENT_RECEIVED" || tx.type === "LOAN_REPAID") {
        cashflowMap[dateStr].inward += tx.amount;
      } else if (tx.type === "EXPENSE" || tx.type === "LOAN_GIVEN") {
        cashflowMap[dateStr].outward += tx.amount;
      }
    });

    const cashflowChartData = Object.keys(cashflowMap).map((date) => ({
      date,
      Inward: cashflowMap[date].inward,
      Outward: cashflowMap[date].outward,
    }));

    return {
      success: true,
      inventoryPieData,
      totalUdhariRisk,
      totalGirviRisk,
      cashflowChartData,
    };
  } catch (error: any) {
    console.error("Error generating reports:", error);
    return { success: false, error: error.message };
  }
}
