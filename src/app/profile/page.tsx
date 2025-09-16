"use client";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("USER");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const res = await fetch("/api/me");
      const data = await res.json();
      setLoading(false);
      if (!res.ok) {
        setError(data.message || "Failed to load profile");
        return;
      }
      setEmail(data.email);
      setName(data.name || "");
      setRole(data.role);
    })();
  }, []);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    const res = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.message || "Save failed");
      return;
    }
    setSaved(true);
  }

  return (
    <div className="min-h-screen p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">My Profile</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <form onSubmit={onSave} className="space-y-4">
          {error && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
              {error}
            </div>
          )}
          {saved && (
            <div className="text-sm text-green-800 bg-green-50 border border-green-200 rounded p-2">
              Saved
            </div>
          )}
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={email}
              disabled
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Name</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Role</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={role}
              disabled
            />
          </div>
          <button className="px-4 py-2 rounded bg-black text-white">
            Save
          </button>
        </form>
      )}
    </div>
  );
}
