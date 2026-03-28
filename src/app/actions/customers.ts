"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Customer } from "@prisma/client";

export async function createCustomer(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const address = formData.get("address") as string | null;
    const governmentId = formData.get("governmentId") as string | null;

    if (!name || !phone) {
      return { success: false, error: "Name and phone are required." };
    }

    await prisma.customer.create({
      data: {
        name,
        phone,
        address: address || null,
        governmentId: governmentId || null,
      },
    });

    revalidatePath("/customers");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create customer:", error);
    return { success: false, error: error.message };
  }
}

export async function updateCustomer(id: string, formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const address = formData.get("address") as string | null;
    const governmentId = formData.get("governmentId") as string | null;

    if (!name || !phone) {
      return { success: false, error: "Name and phone are required." };
    }

    await prisma.customer.update({
      where: { id },
      data: {
        name,
        phone,
        address: address || null,
        governmentId: governmentId || null,
      },
    });

    revalidatePath("/customers");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update customer:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteCustomer(id: string) {
  try {
    await prisma.customer.delete({ where: { id } });
    revalidatePath("/customers");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete customer:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Fetch a minimal list of customers (ID and Name) for dropdowns.
 */
export async function getCustomersList(): Promise<Array<{ id: string; name: string }>> {
  try {
    const customers = await prisma.customer.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });
    return customers;
  } catch (error) {
    console.error("Failed to fetch customers list:", error);
    return [];
  }
}
