"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

export async function getEmployees() {
  try {
    const employees = await prisma.user.findMany({
      include: {
        _count: {
          select: { invoices: true, transactions: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, employees };
  } catch (error: any) {
    console.error("Error fetching employees:", error);
    return { success: false, error: error.message };
  }
}

export async function createEmployee(data: {
  name: string;
  email: string;
  password?: string;
  role: Role;
}) {
  try {
    // 1. Check if email exists
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new Error("Email already registered in the system.");
    }

    // 2. Hash password
    const plainPassword = data.password || "password123";
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // 3. Create User
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
      },
      select: { id: true, name: true, email: true, role: true } // Omit returning password
    });

    revalidatePath("/employees");
    return { success: true, employee: user };
  } catch (error: any) {
    console.error("Error creating employee:", error);
    return { success: false, error: error.message };
  }
}
