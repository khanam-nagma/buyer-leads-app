"use client";
import { useState } from "react";
import {
  PURPOSE_OPTIONS,
  SOURCE_OPTIONS,
  TIMELINE_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  BHK_OPTIONS,
  CITY_OPTIONS,
  timelineFromPrisma,
  bhkFromPrisma,
  sourceFromPrisma,
} from "@/types/buyer";
import TagInput from "@/components/TagInput";

export default function EditForm({ buyer }: { buyer: any }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>(
    buyer.tags
      ? String(buyer.tags)
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean)
      : []
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const payload: any = Object.fromEntries(fd.entries());
    payload.budgetMin = payload.budgetMin ? Number(payload.budgetMin) : "";
    payload.budgetMax = payload.budgetMax ? Number(payload.budgetMax) : "";
    payload.tags = String(payload.tags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    payload.updatedAt = buyer.updatedAt;

    setSaving(true);
    const res = await fetch(`/api/buyers/${buyer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.message || "Failed to save");
      return;
    }
    window.location.reload();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
          {error}
        </div>
      )}
      <input type="hidden" name="updatedAt" defaultValue={buyer.updatedAt} />
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1">
            Full name{" "}
            <span className="text-red-600" aria-hidden>
              *
            </span>
          </label>
          <input
            name="fullName"
            defaultValue={buyer.fullName}
            className="w-full border rounded px-3 py-2"
            required
            minLength={2}
          />
        </div>
        <div>
          <label className="block text-sm mb-1">
            Phone{" "}
            <span className="text-red-600" aria-hidden>
              *
            </span>
          </label>
          <input
            name="phone"
            defaultValue={buyer.phone}
            className="w-full border rounded px-3 py-2"
            required
            pattern="[0-9]{10,15}"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input
            name="email"
            defaultValue={buyer.email ?? ""}
            className="w-full border rounded px-3 py-2"
            type="email"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">
            City{" "}
            <span className="text-red-600" aria-hidden>
              *
            </span>
          </label>
          <select
            name="city"
            defaultValue={buyer.city}
            className="w-full border rounded px-3 py-2"
          >
            {CITY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">
            Property type{" "}
            <span className="text-red-600" aria-hidden>
              *
            </span>
          </label>
          <select
            name="propertyType"
            defaultValue={buyer.propertyType}
            className="w-full border rounded px-3 py-2"
          >
            {PROPERTY_TYPE_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">
            BHK{" "}
            <span className="text-red-600" aria-hidden>
              *
            </span>
          </label>
          <select
            name="bhk"
            defaultValue={buyer.bhk ? bhkFromPrisma(buyer.bhk) : ""}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">(optional)</option>
            {BHK_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Budget min</label>
          <input
            name="budgetMin"
            defaultValue={buyer.budgetMin ?? ""}
            className="w-full border rounded px-3 py-2"
            inputMode="numeric"
            pattern="[0-9]*"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Budget max</label>
          <input
            name="budgetMax"
            defaultValue={buyer.budgetMax ?? ""}
            className="w-full border rounded px-3 py-2"
            inputMode="numeric"
            pattern="[0-9]*"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">
            Timeline{" "}
            <span className="text-red-600" aria-hidden>
              *
            </span>
          </label>
          <select
            name="timeline"
            defaultValue={timelineFromPrisma(buyer.timeline)}
            className="w-full border rounded px-3 py-2"
          >
            {TIMELINE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">
            Source{" "}
            <span className="text-red-600" aria-hidden>
              *
            </span>
          </label>
          <select
            name="source"
            defaultValue={sourceFromPrisma(buyer.source)}
            className="w-full border rounded px-3 py-2"
          >
            {SOURCE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Status</label>
          <select
            name="status"
            defaultValue={buyer.status}
            className="w-full border rounded px-3 py-2"
          >
            {[
              "New",
              "Qualified",
              "Contacted",
              "Visited",
              "Negotiation",
              "Converted",
              "Dropped",
            ].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm mb-1">Notes</label>
        <textarea
          name="notes"
          defaultValue={buyer.notes ?? ""}
          className="w-full border rounded px-3 py-2"
          rows={4}
        />
      </div>
      <div>
        <label className="block text-sm mb-1">Tags</label>
        <TagInput
          value={tags}
          onChange={setTags}
          placeholder="Type to search, Enter to add"
        />
        <input type="hidden" name="tags" value={tags.join(", ")} />
      </div>
      <button
        disabled={saving}
        className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
