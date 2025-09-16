import { prisma } from "@/lib/prisma";
import { headers, cookies } from "next/headers";

export async function getCurrentUser() {
  const requestHeaders = await headers();
  const requestCookies = await cookies();
  const headerEmail =
    requestHeaders.get("x-user-email") ||
    requestCookies.get("demo-email")?.value;
  const email =
    headerEmail ?? process.env.DEMO_USER_EMAIL ?? "demo@example.com";
  const name = headerEmail ? undefined : "Demo User";

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name },
  });

  return user;
}
