import { $Enums } from "@prisma/client";

export type City = "Chandigarh" | "Mohali" | "Zirakpur" | "Panchkula" | "Other";
export type PropertyType = "Apartment" | "Villa" | "Plot" | "Office" | "Retail";
export type BHK = "Studio" | "1" | "2" | "3" | "4";
export type Purpose = "Buy" | "Rent";
export type Timeline = "0-3m" | "3-6m" | ">6m" | "Exploring";
export type Source = "Website" | "Referral" | "Walk-in" | "Call" | "Other";

export type BuyerForm = {
  fullName: string;
  email?: string;
  phone: string;
  city: City;
  propertyType: PropertyType;
  bhk?: BHK;
  purpose: Purpose;
  budgetMin?: number | "";
  budgetMax?: number | "";
  timeline: Timeline;
  source: Source;
  notes?: string;
  tags: string[];
};

export const CITY_OPTIONS: City[] = [
  "Chandigarh",
  "Mohali",
  "Zirakpur",
  "Panchkula",
  "Other",
];

export const PROPERTY_TYPE_OPTIONS: PropertyType[] = [
  "Apartment",
  "Villa",
  "Plot",
  "Office",
  "Retail",
];

export const BHK_OPTIONS: BHK[] = ["Studio", "1", "2", "3", "4"];

export const PURPOSE_OPTIONS: Purpose[] = ["Buy", "Rent"];

export const TIMELINE_OPTIONS: Timeline[] = [
  "0-3m",
  "3-6m",
  ">6m",
  "Exploring",
];

export const SOURCE_OPTIONS: Source[] = [
  "Website",
  "Referral",
  "Walk-in",
  "Call",
  "Other",
];

export function timelineToPrisma(t: Timeline): $Enums.Timeline {
  return (
    {
      "0-3m": "ZERO_TO_3M",
      "3-6m": "THREE_TO_6M",
      ">6m": "GT_6M",
      Exploring: "Exploring",
    } as const
  )[t] as $Enums.Timeline;
}

export function timelineFromPrisma(t: $Enums.Timeline): Timeline {
  return (
    {
      ZERO_TO_3M: "0-3m",
      THREE_TO_6M: "3-6m",
      GT_6M: ">6m",
      Exploring: "Exploring",
    } as const
  )[t] as Timeline;
}

export function bhkToPrisma(b: BHK): $Enums.BHK {
  return (
    {
      Studio: "Studio",
      "1": "One",
      "2": "Two",
      "3": "Three",
      "4": "Four",
    } as const
  )[b] as $Enums.BHK;
}

export function bhkFromPrisma(b: $Enums.BHK): BHK {
  return (
    { Studio: "Studio", One: "1", Two: "2", Three: "3", Four: "4" } as const
  )[b] as BHK;
}

export function sourceToPrisma(s: Source): $Enums.Source {
  return (
    {
      Website: "Website",
      Referral: "Referral",
      "Walk-in": "Walk_in",
      Call: "Call",
      Other: "Other",
    } as const
  )[s] as $Enums.Source;
}

export function sourceFromPrisma(s: $Enums.Source): Source {
  return (
    {
      Website: "Website",
      Referral: "Referral",
      Walk_in: "Walk-in",
      Call: "Call",
      Other: "Other",
    } as const
  )[s] as Source;
}
