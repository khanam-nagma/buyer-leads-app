import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { $Enums } from "@prisma/client";
import { buyerSchema } from "@/validation/buyer";
import { rateLimit } from "@/lib/ratelimit";
import { headers } from "next/headers";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const buyer = await prisma.buyer.findUnique({ where: { id: params.id } });
  if (!buyer)
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(buyer);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  const current = await prisma.buyer.findUnique({ where: { id: params.id } });
  if (!current)
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  if (current.ownerId !== user.id)
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  await prisma.buyer.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const h = await headers();
  const ip = h.get("x-forwarded-for") || "unknown";
  if (!rateLimit(`update:${ip}`, 20))
    return NextResponse.json({ message: "Too many requests" }, { status: 429 });
  const user = await getCurrentUser();
  const body = await req.json();
  const { updatedAt, ...input } = body as any;
  // Load current for ownership/concurrency and to default missing required fields
  const current = await prisma.buyer.findUnique({ where: { id: params.id } });
  if (!current)
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  if (current.ownerId !== user.id)
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  if (
    updatedAt &&
    new Date(updatedAt).getTime() !== new Date(current.updatedAt).getTime()
  ) {
    return NextResponse.json(
      { message: "Record changed, please refresh" },
      { status: 409 }
    );
  }

  const normalizedInput = {
    // default required fields to current if omitted
    fullName: input.fullName ?? current.fullName,
    phone: input.phone ?? current.phone,
    city: input.city ?? current.city,
    propertyType: input.propertyType ?? current.propertyType,
    purpose: input.purpose ?? current.purpose,
    timeline: input.timeline ?? (current.timeline as any),
    source: input.source ?? (current.source as any),
    // numeric budget union normalization
    budgetMin:
      input.budgetMin !== undefined ? input.budgetMin : current.budgetMin ?? "",
    budgetMax:
      input.budgetMax !== undefined ? input.budgetMax : current.budgetMax ?? "",
    // optionals normalization
    email: input.email ? String(input.email) : undefined,
    notes: input.notes ? String(input.notes) : undefined,
    bhk: input.bhk ? String(input.bhk) : undefined,
    tags: Array.isArray(input.tags) ? input.tags : [],
  };

  const parsed = buyerSchema.safeParse(normalizedInput);
  if (!parsed.success) {
    return NextResponse.json(
      {
        message: parsed.error.issues
          .map((i: { message: string }) => i.message)
          .join(", "),
      },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const timelineMap: Record<string, $Enums.Timeline> = {
    "0-3m": "ZERO_TO_3M",
    "3-6m": "THREE_TO_6M",
    ">6m": "GT_6M",
    Exploring: "Exploring",
  } as const;
  const timelinePrisma = timelineMap[String(data.timeline)];
  const bhkMap: Record<string, $Enums.BHK> = {
    Studio: "Studio",
    "1": "One",
    "2": "Two",
    "3": "Three",
    "4": "Four",
  } as const;
  const bhkPrisma = data.bhk ? bhkMap[String(data.bhk)] : null;
  const sourceMap: Record<string, $Enums.Source> = {
    Website: "Website",
    Referral: "Referral",
    "Walk-in": "Walk_in",
    Call: "Call",
    Other: "Other",
  } as const;
  const sourcePrisma = sourceMap[String(data.source)];

  const updated = await prisma.buyer.update({
    where: { id: params.id },
    data: {
      fullName: data.fullName.trim(),
      email: data.email?.trim() || null,
      phone: data.phone,
      city: data.city,
      propertyType: data.propertyType,
      bhk: bhkPrisma,
      purpose: data.purpose,
      budgetMin: typeof data.budgetMin === "number" ? data.budgetMin : null,
      budgetMax: typeof data.budgetMax === "number" ? data.budgetMax : null,
      timeline: timelinePrisma,
      source: sourcePrisma,
      notes: data.notes?.trim() || null,
      tags:
        Array.isArray(data.tags) && data.tags.length
          ? data.tags.join(",")
          : null,
      status:
        typeof (body as any).status === "string"
          ? (body as any).status
          : undefined,
    },
  });

  const diff: Record<string, { old: unknown; new: unknown }> = {};
  (Object.keys(updated) as (keyof typeof updated)[]).forEach((k) => {
    if (k === "updatedAt") return;
    // @ts-ignore
    if (updated[k] !== (current as any)[k]) {
      diff[String(k)] = { old: (current as any)[k], new: (updated as any)[k] };
    }
  });
  if (Object.keys(diff).length) {
    await prisma.buyerHistory.create({
      data: {
        buyerId: updated.id,
        changedBy: user.id,
        diff: { action: "update", fields: diff } as any,
      },
    });
  }

  return NextResponse.json({ id: updated.id });
}
