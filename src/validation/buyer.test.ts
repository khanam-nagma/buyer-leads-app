import { describe, it, expect } from "vitest";
import { buyerSchema } from "./buyer";

describe("buyerSchema", () => {
  it("rejects max < min", () => {
    const r = buyerSchema.safeParse({
      fullName: "John Doe",
      phone: "1234567890",
      city: "Chandigarh",
      propertyType: "Apartment",
      bhk: "1",
      purpose: "Buy",
      budgetMin: 200,
      budgetMax: 100,
      timeline: "0-3m",
      source: "Website",
      notes: "",
      tags: [],
      email: "",
    });
    expect(r.success).toBe(false);
  });
});
