import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ message: "Invalid" }, { status: 400 });
  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash)
    return NextResponse.json(
      { message: "Invalid credentials" },
      { status: 401 }
    );
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok)
    return NextResponse.json(
      { message: "Invalid credentials" },
      { status: 401 }
    );
  const res = NextResponse.json({ id: user.id, role: user.role });
  // set session cookie (very simple demo cookie)
  res.cookies.set("demo-email", email, {
    path: "/",
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 365,
  });
  res.cookies.set("demo-role", user.role, {
    path: "/",
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
