"use server";

import { prisma } from "@/lib/prisma";
import { TransactionType } from "@prisma/client";

const GST_RATE = 0.03; // 3% default GST

/**
 * Fetch the current gold rate from settings.
 */
export async function getCurrentGoldRate(): Promise<number> {
  const setting = await prisma.settings.findFirst();
  return setting?.goldRate ?? 0;
}

/**
 * Create a new invoice.
 *
 * The form data is expected to contain:
 * - `customerId`: string
 * - One or more invoice items encoded as repeated fields:
 *   - `items[index][itemId]`
 *   - `items[index][weight]`
 *   - `items[index][makingCharges]`
 *
 * Returns an object indicating success and the newly created invoice ID.
 */
export async function createInvoice(formData: FormData): Promise<{ success: boolean; invoiceId?: string; error?: string }> {
  try {
    const customerId = formData.get("customerId")?.toString();
    if (!customerId) {
      throw new Error("customerId is required");
    }
    // TODO: Replace with authenticated user ID from session when auth is wired
    const creator = await prisma.user.findFirst({ select: { id: true } });
    if (!creator) {
      throw new Error("No user found to associate invoice");
    }
    const userId = creator.id;

    // Parse dynamic items from FormData
    const items: Array<{ itemId: string; weight: number; makingCharges: number }> = [];
    // FormData keys will look like: items[0][itemId], items[0][weight], items[0][makingCharges]
    for (const [key, value] of formData.entries()) {
      if (!key.startsWith("items[")) continue;
      const match = key.match(/^items\[(\d+)\]\[(itemId|weight|makingCharges)\]$/);
      if (!match) continue;
      const index = Number(match[1]);
      const field = match[2] as "itemId" | "weight" | "makingCharges";

      if (!items[index]) {
        items[index] = { itemId: "", weight: 0, makingCharges: 0 };
      }

      if (field === "itemId") {
        items[index].itemId = String(value);
      } else if (field === "weight") {
        items[index].weight = Number(value);
      } else if (field === "makingCharges") {
        items[index].makingCharges = Number(value);
      }
    }

    const validItems = items.filter((it) => it && it.itemId && it.weight > 0);
    if (validItems.length === 0) {
      throw new Error("At least one invoice item is required");
    }

    const goldRate = await getCurrentGoldRate();

    // Calculate amounts per item and totals
    const itemAmounts = validItems.map((it) => {
      const baseAmount = it.weight * goldRate + it.makingCharges;
      return { ...it, amount: baseAmount };
    });

    const subTotal = itemAmounts.reduce((sum, it) => sum + it.amount, 0);
    const gstAmount = subTotal * GST_RATE;
    const totalAmount = subTotal + gstAmount;

    // Use a transaction to ensure consistency between invoice, items, inventory and transaction log
    const invoice = await prisma.$transaction(async (tx) => {
      // Generate a simple invoice number. In production you might use a more robust scheme.
      const invoiceNumber = `INV-${Date.now()}`;

      const createdInvoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          customerId,
          userId,
          totalAmount,
          gstAmount,
          status: "UNPAID",
        },
      });

      // Create invoice items and update inventory
      for (const it of itemAmounts) {
        // Check inventory first
        const inventoryItem = await tx.inventoryItem.findUnique({
          where: { id: it.itemId },
        });

        if (!inventoryItem) {
          throw new Error("Inventory item not found");
        }

        if (inventoryItem.quantity <= 0) {
          throw new Error(`Insufficient stock for item ${inventoryItem.name}`);
        }

        await tx.invoiceItem.create({
          data: {
            invoiceId: createdInvoice.id,
            itemId: it.itemId,
            weight: it.weight as number,
            makingCharges: it.makingCharges,
            goldRate,
            gstRate: GST_RATE,
            amount: it.amount,
          },
        });

        await tx.inventoryItem.update({
          where: { id: it.itemId },
          data: { quantity: { decrement: 1 } },
        });
      }

      // Record a sale transaction
      await tx.transaction.create({
        data: {
          type: TransactionType.SALE,
          amount: totalAmount,
          description: `Invoice ${createdInvoice.invoiceNumber} created`,
          customerId,
          userId,
          invoiceId: createdInvoice.id,
        },
      });

      return createdInvoice;
    });

    return { success: true, invoiceId: invoice.id };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

/**
 * Fetch a single invoice with all relations needed for the details page.
 */
export async function getInvoiceDetails(id: string) {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: true,
        user: { select: { name: true, email: true } },
        items: {
          include: {
            item: true,
          },
        },
      },
    });

    return invoice;
  } catch (error) {
    console.error("Failed to fetch invoice details", error);
    return null;
  }
}


