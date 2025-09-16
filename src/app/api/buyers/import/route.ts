import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buyerSchema } from "@/validation/buyer";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

function parseCSV(text: string): {
  rows: Record<string, string>[];
  error?: string;
} {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (!lines.length) return { rows: [], error: "Empty file" };
  const header = lines[0].split(",");
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(",");
    const rec: Record<string, string> = {};
    header.forEach((h, i) => (rec[h] = cols[i] ?? ""));
    return rec;
  });
  return { rows };
}

export async function POST(req: NextRequest) {
  const data = await req.formData();
  const f = data.get("file");
  if (!(f instanceof File))
    return NextResponse.json({ message: "No file" }, { status: 400 });
  const text = await f.text();
  const { rows, error } = parseCSV(text);
  if (error) return NextResponse.json({ message: error }, { status: 400 });
  if (rows.length > 200)
    return NextResponse.json({ message: "Max 200 rows" }, { status: 400 });

  const user = await getCurrentUser();

  const headerOrder = [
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

  const errors: { row: number; message: string }[] = [];
  const toInsert: any[] = [];

  rows.forEach((r, idx) => {
    const rowNum = idx + 2; // account for header
    const tags = (r.tags || "")
      .split("|")
      .map((t) => t.trim())
      .filter(Boolean);
    const candidate = {
      fullName: r.fullName,
      email: r.email || undefined,
      phone: r.phone,
      city: r.city,
      propertyType: r.propertyType,
      bhk: r.bhk || undefined,
      purpose: r.purpose,
      budgetMin: r.budgetMin ? Number(r.budgetMin) : "",
      budgetMax: r.budgetMax ? Number(r.budgetMax) : "",
      timeline: r.timeline,
      source: r.source,
      notes: r.notes || undefined,
      tags,
    };
    const parsed = buyerSchema.safeParse(candidate);
    if (!parsed.success) {
      const msg = parsed.error.issues.map((i) => i.message).join("; ");
      errors.push({ row: rowNum, message: msg });
      return;
    }
    const p = parsed.data;
    toInsert.push({
      fullName: p.fullName.trim(),
      email: p.email?.trim() || null,
      phone: p.phone,
      city: p.city,
      propertyType: p.propertyType,
      bhk: p.bhk
        ? (
            {
              Studio: "Studio",
              "1": "One",
              "2": "Two",
              "3": "Three",
              "4": "Four",
            } as const
          )[p.bhk]
        : null,
      purpose: p.purpose,
      budgetMin: typeof p.budgetMin === "number" ? p.budgetMin : null,
      budgetMax: typeof p.budgetMax === "number" ? p.budgetMax : null,
      timeline: (
        {
          "0-3m": "ZERO_TO_3M",
          "3-6m": "THREE_TO_6M",
          ">6m": "GT_6M",
          Exploring: "Exploring",
        } as const
      )[p.timeline],
      source: (
        {
          Website: "Website",
          Referral: "Referral",
          "Walk-in": "Walk_in",
          Call: "Call",
          Other: "Other",
        } as const
      )[p.source],
      notes: p.notes?.trim() || null,
      tags: p.tags.length ? p.tags.join(",") : null,
      status:
        r.status &&
        [
          "New",
          "Qualified",
          "Contacted",
          "Visited",
          "Negotiation",
          "Converted",
          "Dropped",
        ].includes(r.status)
          ? r.status
          : "New",
      ownerId: user.id,
    });
  });

  if (errors.length) {
    return NextResponse.json({ inserted: 0, errors }, { status: 400 });
  }

  const result = await prisma.$transaction(async (tx) => {
    const created = await tx.buyer.createMany({ data: toInsert });
    return created.count;
  });

  return NextResponse.json({ inserted: result, errors: [] });
}
