"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { ItemCategory } from "@prisma/client";
import crypto from "crypto";

function generateSKU(category: ItemCategory) {
  const prefix =
    category === "GOLD"
      ? "GLD"
      : category === "SILVER"
      ? "SLV"
      : category === "DIAMOND"
      ? "DMD"
      : category === "PLATINUM"
      ? "PLT"
      : "OTH";
  
  // Create a fast, un-guessable 6-character hex suffix
  const uniqueChars = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${uniqueChars}`;
}

export async function createInventoryItem(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const category = formData.get("category") as ItemCategory;
    const weight = parseFloat(formData.get("weight") as string);
    const purity = formData.get("purity") as string;
    const makingCharges = parseFloat(formData.get("makingCharges") as string);
    const quantity = parseInt(formData.get("quantity") as string);
    const supplierId = formData.get("supplierId") as string | null;
    const imageUrl = formData.get("imageUrl") as string | null;

    if (!name || isNaN(weight) || isNaN(makingCharges) || isNaN(quantity)) {
      return { success: false, error: "Please provide valid numbers for weight, making charges, and quantity." };
    }

    const sku = generateSKU(category);

    await prisma.inventoryItem.create({
      data: {
        sku,
        name,
        category,
        weight,
        purity,
        makingCharges,
        imageUrl,
        quantity,
        supplierId: supplierId || null,
      },
    });

    revalidatePath("/inventory");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create item:", error);
    return { success: false, error: error.message };
  }
}

export async function updateInventoryItem(id: string, formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const category = formData.get("category") as ItemCategory;
    const weight = parseFloat(formData.get("weight") as string);
    const purity = formData.get("purity") as string;
    const makingCharges = parseFloat(formData.get("makingCharges") as string);
    const quantity = parseInt(formData.get("quantity") as string);
    const supplierId = formData.get("supplierId") as string | null;
    const imageUrl = formData.get("imageUrl") as string | null;

    if (!name || isNaN(weight) || isNaN(makingCharges) || isNaN(quantity)) {
      return { success: false, error: "Please provide valid numbers for weight, making charges, and quantity." };
    }

    const updateData: any = {
      name,
      category,
      weight,
      purity,
      makingCharges,
      quantity,
      supplierId: supplierId || null,
    };

    if (imageUrl) {
      updateData.imageUrl = imageUrl;
    }

    await prisma.inventoryItem.update({
      where: { id },
      data: updateData,
    });

    revalidatePath("/inventory");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update item:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteInventoryItem(id: string) {
  try {
    await prisma.inventoryItem.delete({
      where: { id },
    });
    revalidatePath("/inventory");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete item:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Minimal inventory list for invoice item selection.
 */
export async function getInventoryForBilling() {
  try {
    const items = await prisma.inventoryItem.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        sku: true,
        weight: true,
        makingCharges: true,
        quantity: true,
      },
    });
    return items;
  } catch (error) {
    console.error("Failed to load inventory for billing", error);
    return [];
  }
}
