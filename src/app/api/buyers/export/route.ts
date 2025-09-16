import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { $Enums } from "@prisma/client";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const where: any = {};
  const city = searchParams.get("city");
  const propertyType = searchParams.get("propertyType");
  const status = searchParams.get("status");
  const timeline = searchParams.get("timeline");
  const query = searchParams.get("q");
  if (city) where.city = city;
  if (propertyType) where.propertyType = propertyType;
  if (status) where.status = status;
  if (timeline) {
    const map: Record<string, $Enums.Timeline> = {
      "0-3m": "ZERO_TO_3M",
      "3-6m": "THREE_TO_6M",
      ">6m": "GT_6M",
      Exploring: "Exploring",
    } as const;
    where.timeline = map[timeline] ?? timeline;
  }
  if (query) {
    where.OR = [
      { fullName: { contains: query } },
      { phone: { contains: query } },
      { email: { contains: query } },
    ];
  }
  const rows = await prisma.buyer.findMany({
    where,
    orderBy: { updatedAt: "desc" },
  });
  const header = [
    "fullName",
    "email",
    "phone",
    "city",
    "propertyType",
    "bhk",
    "purpose",
    "budgetMin",
    "budgetMax",
    "timeline",
    "source",
    "notes",
    "tags",
    "status",
  ];
  const quoteField = (v: unknown) => {
    const s = v == null ? "" : String(v);
    const escaped = s.replace(/"/g, '""').replace(/[\r\n]+/g, " ");
    return `"${escaped}"`;
  };
  const csv = [header.join(",")]
    .concat(
      rows.map((r) =>
        [
          quoteField(r.fullName),
          quoteField(r.email ?? ""),
          quoteField(r.phone),
          quoteField(r.city),
          quoteField(r.propertyType),
          quoteField(r.bhk ?? ""),
          quoteField(r.purpose),
          quoteField(r.budgetMin ?? ""),
          quoteField(r.budgetMax ?? ""),
          quoteField(r.timeline),
          quoteField(r.source),
          quoteField(r.notes ?? ""),
          quoteField(r.tags ?? ""),
          quoteField(r.status),
        ].join(",")
      )
    )
    .join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename=buyers.csv`,
    },
  });
}
