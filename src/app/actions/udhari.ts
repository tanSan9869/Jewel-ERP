"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getUdhariAccounts() {
  try {
    const accounts = await prisma.udhariAccount.findMany({
      include: {
        customer: true,
        payments: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, accounts };
  } catch (error: any) {
    console.error("Error fetching udhari accounts:", error);
    return { success: false, error: error.message };
  }
}

export async function createUdhariAccount(data: { customerId: string; initialAmount: number }) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      // Create Udhari Account
      const account = await tx.udhariAccount.create({
        data: {
          customerId: data.customerId,
          totalCredit: data.initialAmount,
          balance: data.initialAmount,
          status: "ACTIVE",
        },
      });

      return account;
    });

    revalidatePath("/udhari");
    return { success: true, account: result };
  } catch (error: any) {
    console.error("Error creating udhari account:", error);
    return { success: false, error: error.message };
  }
}

export async function addUdhariPayment(data: {
  accountId: string;
  amount: number;
  method: "CASH" | "CARD" | "UPI" | "BANK_TRANSFER";
  userId: string;
}) {
  try {
    const account = await prisma.udhariAccount.findUnique({
      where: { id: data.accountId },
      include: { customer: true },
    });

    if (!account) {
      throw new Error("Account not found");
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the payment record
      const payment = await tx.udhariPayment.create({
        data: {
          udhariAccountId: data.accountId,
          amount: data.amount,
          method: data.method,
        },
      });

      // 2. Reduce the balance of the Udhari Account
      const newBalance = account.balance - data.amount;
      const status = newBalance <= 0 ? "CLOSED" : "ACTIVE";

      const updatedAccount = await tx.udhariAccount.update({
        where: { id: data.accountId },
        data: {
          balance: newBalance,
          status,
        },
      });

      // 3. Log a generic transaction for incoming cash
      await tx.transaction.create({
        data: {
          type: "PAYMENT_RECEIVED",
          amount: data.amount,
          description: `Udhari repayment received from ${account.customer.name}`,
          customerId: account.customerId,
          userId: data.userId,
          udhariPaymentId: payment.id,
        },
      });

      return updatedAccount;
    });

    revalidatePath("/udhari");
    return { success: true, account: result };
  } catch (error: any) {
    console.error("Error adding udhari payment:", error);
    return { success: false, error: error.message };
  }
}
