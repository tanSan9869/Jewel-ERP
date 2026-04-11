"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getGirviAccounts() {
  try {
    const accounts = await prisma.girviAccount.findMany({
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
    console.error("Error fetching girvi accounts:", error);
    return { success: false, error: error.message };
  }
}

export async function createGirviAccount(data: {
  customerId: string;
  itemDescription: string;
  weight: number;
  loanAmount: number;
  interestRate: number;
  startDate: string;
  dueDate: string;
  userId: string;
}) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Girvi Account
      const account = await tx.girviAccount.create({
        data: {
          customerId: data.customerId,
          itemDescription: data.itemDescription,
          weight: data.weight,
          loanAmount: data.loanAmount,
          interestRate: data.interestRate,
          startDate: new Date(data.startDate),
          dueDate: new Date(data.dueDate),
          status: "ACTIVE",
        },
      });

      // 2. Log a transaction for money leaving the store
      await tx.transaction.create({
        data: {
          type: "LOAN_GIVEN",
          amount: data.loanAmount,
          description: `Girvi Loan Given for: ${data.itemDescription}`,
          customerId: data.customerId,
          userId: data.userId,
          // note: we don't have a direct girviAccountId in transaction schema, so we rely on customer/generic links
        },
      });

      return account;
    });

    revalidatePath("/girvi");
    return { success: true, account: result };
  } catch (error: any) {
    console.error("Error creating girvi account:", error);
    return { success: false, error: error.message };
  }
}

export async function addGirviPayment(data: {
  accountId: string;
  amount: number;
  isPrincipal: boolean;
  method: "CASH" | "CARD" | "UPI" | "BANK_TRANSFER";
  userId: string;
}) {
  try {
    const account = await prisma.girviAccount.findUnique({
      where: { id: data.accountId },
      include: { customer: true },
    });

    if (!account) {
      throw new Error("Account not found");
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the payment record
      const payment = await tx.girviPayment.create({
        data: {
          girviAccountId: data.accountId,
          amount: data.amount,
          isPrincipal: data.isPrincipal,
          method: data.method,
        },
      });

      // 2. Adjust Loan Amount and Status IF it's a principal payment
      let updatedAccount = account;
      if (data.isPrincipal) {
        const newLoanAmount = account.loanAmount - data.amount;
        const status = newLoanAmount <= 0 ? "CLOSED" : "ACTIVE";

        updatedAccount = await tx.girviAccount.update({
          where: { id: data.accountId },
          data: {
            loanAmount: newLoanAmount,
            status,
          },
        }) as any;
      }

      // 3. Log the transaction based on payment type
      const transactionType = data.isPrincipal ? "LOAN_REPAID" : "PAYMENT_RECEIVED";
      const descType = data.isPrincipal ? "Principal" : "Interest";
      
      await tx.transaction.create({
        data: {
          type: transactionType,
          amount: data.amount,
          description: `Girvi ${descType} payment from ${account.customer.name}`,
          customerId: account.customerId,
          userId: data.userId,
          girviPaymentId: payment.id,
        },
      });

      return updatedAccount;
    });

    revalidatePath("/girvi");
    return { success: true, account: result };
  } catch (error: any) {
    console.error("Error adding girvi payment:", error);
    return { success: false, error: error.message };
  }
}
