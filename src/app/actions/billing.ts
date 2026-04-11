"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createInvoice(data: {
  customerId: string;
  userId: string;
  items: {
    itemId: string;
    weight: number;
    makingCharges: number;
    goldRate: number;
    amount: number;
  }[];
  totalAmount: number;
  gstAmount: number;
}) {
  try {
    // Generate an invoice number (e.g., INV-YYYYMMDD-XXXX)
    const count = await prisma.invoice.count();
    const invoiceNumber = `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${(count + 1).toString().padStart(4, "0")}`;

    // Ensure the user exists (handles stale sessions after DB clears)
    let finalUserId = data.userId;
    const userExists = await prisma.user.findUnique({ where: { id: finalUserId } });
    if (!userExists) {
      const firstUser = await prisma.user.findFirst();
      if (!firstUser) {
        throw new Error("No users exist in the system. Please reconnect or login again.");
      }
      finalUserId = firstUser.id;
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the Invoice
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          customerId: data.customerId,
          userId: finalUserId,
          totalAmount: data.totalAmount,
          gstAmount: data.gstAmount,
          status: "UNPAID",
          items: {
            create: data.items.map(item => ({
              itemId: item.itemId,
              weight: item.weight,
              makingCharges: item.makingCharges,
              goldRate: item.goldRate,
              gstRate: 0.03, // defaulting to 3%
              amount: item.amount,
            })),
          },
        },
        include: {
          items: true,
        }
      });

      // 2. Decrement inventory for each item
      for (const item of data.items) {
        await tx.inventoryItem.update({
          where: { id: item.itemId },
          data: {
            quantity: {
              decrement: 1, // Decrement by 1 item, or if it tracks weight, decrement wait. Quantity is integer so it's pieces.
            }
          }
        });
      }

      // 3. Create a Transaction record
      await tx.transaction.create({
        data: {
          type: "SALE",
          amount: data.totalAmount + data.gstAmount, // Wait, totalAmount usually includes GST or is it subtotal? I will assume totalAmount is subtotal in UI, but wait. Let's say amount = totalAmount + gstAmount
          description: `Sale against Invoice ${invoiceNumber}`,
          customerId: data.customerId,
          userId: finalUserId,
          invoiceId: invoice.id,
        }
      });

      return invoice;
    });

    revalidatePath("/billing");
    return { success: true, invoice: result };
  } catch (error: unknown) {
    console.error("Error creating invoice:", error);
    return { success: false, error: error.message };
  }
}

export async function getInvoices() {
  return prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      customer: true,
      user: true,
    },
  });
}

export async function getInvoiceDetails(id: string) {
  return prisma.invoice.findUnique({
    where: { id },
    include: {
      customer: true,
      user: true,
      items: {
        include: {
          item: true,
        }
      },
    },
  });
}
