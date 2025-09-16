import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const buyers = await prisma.buyer.findMany({ select: { tags: true } });
  const set = new Set<string>();
  for (const b of buyers) {
    if (!b.tags) continue;
    b.tags.split(",").forEach((t) => {
      const v = t.trim();
      if (v) set.add(v);
    });
  }
  return NextResponse.json({ tags: Array.from(set).slice(0, 200) });
}
