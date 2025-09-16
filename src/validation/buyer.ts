import { z } from "zod";
import type {
  BuyerForm,
  City,
  PropertyType,
  BHK,
  Purpose,
  Timeline,
  Source,
} from "@/types/buyer";

export const CityEnum = z
  .enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"])
  .brand<"City">();
export const PropertyTypeEnum = z
  .enum(["Apartment", "Villa", "Plot", "Office", "Retail"])
  .brand<"PropertyType">();
export const BHKEnum = z.enum(["1", "2", "3", "4", "Studio"]).brand<"BHK">();
export const PurposeEnum = z.enum(["Buy", "Rent"]).brand<"Purpose">();
export const TimelineEnum = z
  .enum(["0-3m", "3-6m", ">6m", "Exploring"])
  .brand<"Timeline">();
export const SourceEnum = z
  .enum(["Website", "Referral", "Walk-in", "Call", "Other"])
  .brand<"Source">();

export const buyerSchema = z
  .object({
    fullName: z.string().trim().min(2).max(80),
    email: z.string().email().optional().or(z.literal("")),
    phone: z.string().regex(/^[0-9]{10,15}$/),
    city: CityEnum as unknown as z.ZodType<City>,
    propertyType: PropertyTypeEnum as unknown as z.ZodType<PropertyType>,
    bhk: BHKEnum.optional() as unknown as z.ZodType<BHK | undefined>,
    purpose: PurposeEnum as unknown as z.ZodType<Purpose>,
    budgetMin: z
      .union([z.number().int().nonnegative(), z.literal("")])
      .optional(),
    budgetMax: z
      .union([z.number().int().nonnegative(), z.literal("")])
      .optional(),
    timeline: TimelineEnum as unknown as z.ZodType<Timeline>,
    source: SourceEnum as unknown as z.ZodType<Source>,
    notes: z.string().max(1000).optional().or(z.literal("")),
    tags: z.array(z.string()).default([]),
  })
  .superRefine((data: any, ctx: any) => {
    const isRes =
      data.propertyType === "Apartment" || data.propertyType === "Villa";
    if (isRes && !data.bhk) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "bhk is required for Apartment/Villa",
        path: ["bhk"],
      });
    }

    const minVal =
      typeof data.budgetMin === "number" ? data.budgetMin : undefined;
    const maxVal =
      typeof data.budgetMax === "number" ? data.budgetMax : undefined;
    if (minVal !== undefined && maxVal !== undefined && maxVal < minVal) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "budgetMax must be greater than or equal to budgetMin",
        path: ["budgetMax"],
      });
    }
  });

export type BuyerInput = z.infer<typeof buyerSchema>;

export function validateBuyer(input: unknown): BuyerForm {
  const parsed = buyerSchema.parse(input);
  // Normalize empty strings to undefined for optional text fields
  return {
    ...parsed,
    email: parsed.email || undefined,
    notes: parsed.notes || undefined,
  } as BuyerForm;
}
