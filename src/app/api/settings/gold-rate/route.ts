import { prisma } from "@/lib/prisma";

export async function GET() {
  const setting = await prisma.settings.findFirst();
  return Response.json({
    goldRate: setting?.goldRate ?? null,
    updatedAt: setting?.updatedAt ?? null,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const goldRate = Number(body?.goldRate);

    if (!Number.isFinite(goldRate) || goldRate <= 0) {
      console.error("[gold-rate] Invalid goldRate", body);
      return Response.json({ error: "goldRate must be a positive number" }, { status: 400 });
    }

    const existing = await prisma.settings.findFirst();

    if (existing) {
      const updated = await prisma.settings.update({
        where: { id: existing.id },
        data: { goldRate },
      });
      console.log("[gold-rate] Updated", { goldRate: updated.goldRate, updatedAt: updated.updatedAt });
      return Response.json({ goldRate: updated.goldRate, updatedAt: updated.updatedAt });
    }

    const created = await prisma.settings.create({
      data: { goldRate },
    });

    console.log("[gold-rate] Created", { goldRate: created.goldRate, updatedAt: created.updatedAt });
    return Response.json({ goldRate: created.goldRate, updatedAt: created.updatedAt });
  } catch (error) {
    console.error("[gold-rate] Save failed", error);
    return Response.json({ error: "Failed to update gold rate" }, { status: 500 });
  }
}
