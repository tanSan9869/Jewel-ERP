"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getSettings() {
  try {
    let settings = await prisma.settings.findFirst();
    if (!settings) {
      settings = await prisma.settings.create({
        data: { goldRate: 0 }
      });
    }

    let storeSettings = await prisma.storeSettings.findFirst();
    if (!storeSettings) {
      storeSettings = await prisma.storeSettings.create({
        data: {
          storeName: "My Jewellery Store",
          address: "123 Main St",
          phone: "9999999999",
        }
      });
    }

    return { success: true, settings, storeSettings };
  } catch (error: any) {
    console.error("Error fetching settings:", error);
    return { success: false, error: error.message };
  }
}

export async function updatePricingSettings(goldRate: number) {
  try {
    const settings = await prisma.settings.findFirst();
    if (!settings) throw new Error("Settings not found");

    const result = await prisma.settings.update({
      where: { id: settings.id },
      data: { goldRate }
    });

    revalidatePath("/settings");
    return { success: true, settings: result };
  } catch (error: any) {
    console.error("Error updating pricing settings:", error);
    return { success: false, error: error.message };
  }
}

export async function updateStoreSettings(data: {
  storeName: string;
  address: string;
  phone: string;
  gstNumber?: string;
  policy?: string;
}) {
  try {
    const storeSettings = await prisma.storeSettings.findFirst();
    if (!storeSettings) throw new Error("Store settings not found");

    const result = await prisma.storeSettings.update({
      where: { id: storeSettings.id },
      data: {
        storeName: data.storeName,
        address: data.address,
        phone: data.phone,
        gstNumber: data.gstNumber || null,
        policy: data.policy || null,
      }
    });

    revalidatePath("/settings");
    return { success: true, storeSettings: result };
  } catch (error: any) {
    console.error("Error updating store settings:", error);
    return { success: false, error: error.message };
  }
}
