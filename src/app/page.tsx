"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  async function login(role: "USER" | "ADMIN") {
    const target = new URL("/buyers", window.location.origin);
    // We don't have real sessions; we store a hint in localStorage
    if (email) localStorage.setItem("demo-email", email);
    localStorage.setItem("demo-role", role);
    // Also write cookies so middleware can forward to API as headers
    const maxAge = 60 * 60 * 24 * 365; // 1 year
    if (email) {
      document.cookie = `demo-email=${encodeURIComponent(
        email
      )}; Path=/; Max-Age=${maxAge}`;
    } else {
      // clear cookie if previously set
      document.cookie = `demo-email=; Path=/; Max-Age=0`;
    }
    document.cookie = `demo-role=${role}; Path=/; Max-Age=${maxAge}`;
    router.push(target.toString());
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md border rounded p-6 space-y-4">
        <h1 className="text-2xl font-semibold">Login</h1>
        <p className="text-sm text-gray-600">
          This demo uses header-based auth. Enter an email to act as that user
          or leave it blank to use the default demo user.
        </p>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input
            className="w-full border rounded px-3 py-2"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => login("USER")}
            className="px-4 py-2 rounded bg-black text-white"
          >
            Continue as User
          </button>
          <button
            onClick={() => login("ADMIN")}
            className="px-4 py-2 rounded border"
          >
            Continue as Admin
          </button>
        </div>
        <p className="text-xs text-gray-500">
          Tip: Use a REST client and set header <code>x-user-email</code> to the
          same email for API calls.
        </p>
      </div>
    </div>
  );
}
