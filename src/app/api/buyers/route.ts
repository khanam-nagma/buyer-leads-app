import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { $Enums } from "@prisma/client";
import type {
  City,
  PropertyType,
  BHK,
  Purpose,
  Timeline,
  Source,
  BuyerForm,
} from "@/types/buyer";
import { buyerSchema } from "@/validation/buyer";
import { rateLimit } from "@/lib/ratelimit";
import { headers } from "next/headers";

function isEmailValid(email: string) {
  if (!email) return true;
  return /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email);
}

function bad(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function POST(req: NextRequest) {
  try {
    const h = await headers();
    const ip = h.get("x-forwarded-for") || "unknown";
    if (!rateLimit(`create:${ip}`, 30))
      return NextResponse.json(
        { message: "Too many requests" },
        { status: 429 }
      );
    const body = buyerSchema.parse(await req.json()) as BuyerForm;
    const {
      fullName,
      email,
      phone,
      city,
      propertyType,
      bhk,
      purpose,
      budgetMin,
      budgetMax,
      timeline,
      source,
      notes,
      tags,
    } = body;

    if (!fullName || fullName.trim().length < 2)
      return bad("fullName must be at least 2 characters");
    if (!/^[0-9]{10,15}$/.test(phone)) return bad("phone must be 10-15 digits");
    if (email && !isEmailValid(email)) return bad("email is invalid");
    const bhkRequired =
      propertyType === "Apartment" || propertyType === "Villa";
    if (bhkRequired && !bhk) return bad("bhk is required for Apartment/Villa");
    const minVal = typeof budgetMin === "number" ? budgetMin : undefined;
    const maxVal = typeof budgetMax === "number" ? budgetMax : undefined;
    if (minVal !== undefined && maxVal !== undefined && maxVal < minVal) {
      return bad("budgetMax must be greater than or equal to budgetMin");
    }

    const timelinePrisma: $Enums.Timeline = (
      {
        "0-3m": "ZERO_TO_3M",
        "3-6m": "THREE_TO_6M",
        ">6m": "GT_6M",
        Exploring: "Exploring",
      } as const
    )[timeline] as $Enums.Timeline;

    const bhkPrisma: $Enums.BHK | null = bhk
      ? ((
          {
            Studio: "Studio",
            "1": "One",
            "2": "Two",
            "3": "Three",
            "4": "Four",
          } as const
        )[bhk] as $Enums.BHK)
      : null;

    const sourcePrisma: $Enums.Source = (
      {
        Website: "Website",
        Referral: "Referral",
        "Walk-in": "Walk_in",
        Call: "Call",
        Other: "Other",
      } as const
    )[source] as $Enums.Source;

    const user = await getCurrentUser();

    const created = await prisma.buyer.create({
      data: {
        fullName: fullName.trim(),
        email: email?.trim() || null,
        phone,
        city,
        propertyType,
        bhk: bhkPrisma,
        purpose,
        budgetMin: minVal ?? null,
        budgetMax: maxVal ?? null,
        timeline: timelinePrisma,
        source: sourcePrisma,
        notes: notes?.trim() || null,
        tags: Array.isArray(tags) && tags.length > 0 ? tags.join(",") : null,
        ownerId: user.id,
      },
    });

    await prisma.buyerHistory.create({
      data: {
        buyerId: created.id,
        changedBy: user.id,
        diff: {
          action: "create",
          fields: {
            fullName: created.fullName,
            email: created.email,
            phone: created.phone,
            city: created.city,
            propertyType: created.propertyType,
            bhk: created.bhk,
            purpose: created.purpose,
            budgetMin: created.budgetMin,
            budgetMax: created.budgetMax,
            timeline: created.timeline,
            source: created.source,
            notes: created.notes,
            tags: created.tags,
            ownerId: created.ownerId,
          },
        },
      },
    });

    return NextResponse.json({ id: created.id });
  } catch (err: unknown) {
    console.error(err);
    return bad("Unexpected error", 500);
  }
}
