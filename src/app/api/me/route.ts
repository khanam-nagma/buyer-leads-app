import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const schema = z.object({ name: z.string().min(2).max(80).optional() });

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
}

export async function PATCH(req: NextRequest) {
  const me = await getCurrentUser();
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ message: "Invalid" }, { status: 400 });
  const { name } = parsed.data;
  const updated = await prisma.user.update({
    where: { id: me.id },
    data: { name },
  });
  return NextResponse.json({ id: updated.id });
}
