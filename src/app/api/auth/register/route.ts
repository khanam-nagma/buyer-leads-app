import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(80).optional(),
  password: z.string().min(6).max(100),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Invalid" },
      { status: 400 }
    );
  }
  const { email, name, password } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.create({
      data: { email, name, passwordHash },
    });
    return NextResponse.json({ id: user.id });
  } catch (e: any) {
    if (String(e.message).includes("Unique constraint")) {
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 409 }
      );
    }
    return NextResponse.json({ message: "Unexpected error" }, { status: 500 });
  }
}
