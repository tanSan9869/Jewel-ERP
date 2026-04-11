"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getTransactions() {
  try {
    const transactions = await prisma.transaction.findMany({
      take: 200,
      orderBy: { date: "desc" },
      include: {
        user: true,
        customer: true,
      },
    });
    return { success: true, transactions };
  } catch (error: any) {
    console.error("Error fetching transactions:", error);
    return { success: false, error: error.message };
  }
}

export async function addExpenseTransaction(data: {
  amount: number;
  description: string;
  userId: string;
}) {
  try {
    const result = await prisma.transaction.create({
      data: {
        type: "EXPENSE",
        amount: data.amount,
        description: data.description,
        userId: data.userId,
      },
    });

    revalidatePath("/transactions");
    return { success: true, transaction: result };
  } catch (error: any) {
    console.error("Error adding expense:", error);
    return { success: false, error: error.message };
  }
}
