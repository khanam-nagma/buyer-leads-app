"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  BuyerForm as FormState,
  City,
  PropertyType,
  BHK,
  Purpose,
  Timeline,
  Source,
} from "@/types/buyer";
import {
  CITY_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  PURPOSE_OPTIONS,
  TIMELINE_OPTIONS,
  SOURCE_OPTIONS,
} from "@/types/buyer";
import TagInput from "@/components/TagInput";

const initialState: FormState = {
  fullName: "",
  email: "",
  phone: "",
  city: "Chandigarh",
  propertyType: "Apartment",
  bhk: undefined,
  purpose: "Buy",
  budgetMin: "",
  budgetMax: "",
  timeline: "Exploring",
  source: "Website",
  notes: "",
  tags: [],
};

function isEmailValid(email: string) {
  if (!email) return true;
  return /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email);
}

function isPhoneValid(phone: string) {
  return /^[0-9]{10,15}$/.test(phone);
}

export default function NewBuyerPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialState);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const bhkRequired = useMemo(
    () => form.propertyType === "Apartment" || form.propertyType === "Villa",
    [form.propertyType]
  );

  useEffect(() => {
    if (!bhkRequired) {
      setForm((f) => ({ ...f, bhk: undefined }));
    }
  }, [bhkRequired]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.fullName || form.fullName.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!isPhoneValid(form.phone)) {
      setError("Phone must be 10–15 digits.");
      return;
    }
    if (!isEmailValid(form.email || "")) {
      setError("Email is invalid.");
      return;
    }
    if (bhkRequired && !form.bhk) {
      setError("BHK is required for Apartment or Villa.");
      return;
    }
    if (
      form.budgetMin !== "" &&
      form.budgetMax !== "" &&
      typeof form.budgetMin === "number" &&
      typeof form.budgetMax === "number" &&
      form.budgetMax < form.budgetMin
    ) {
      setError("Max budget must be greater than or equal to Min budget.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/buyers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to create buyer");
        // toast error
        window.dispatchEvent(
          new CustomEvent("toast", {
            detail: {
              type: "error",
              message: data.message || "Failed to create buyer",
            },
          })
        );
        setSubmitting(false);
        return;
      }
      window.dispatchEvent(
        new CustomEvent("toast", {
          detail: { type: "success", message: "Lead created successfully" },
        })
      );
      router.push(`/buyers`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Create Lead</h1>
      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 text-red-800 p-3 text-sm">
          {error}
        </div>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">
              Full name{" "}
              <span className="text-red-600" aria-hidden>
                *
              </span>
            </label>
            <input
              className="w-full border rounded px-3 py-2"
              value={form.fullName}
              onChange={(e) => update("fullName", e.target.value)}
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
              className="w-full border rounded px-3 py-2"
              value={form.phone}
              onChange={(e) =>
                update("phone", e.target.value.replace(/[^0-9]/g, ""))
              }
              inputMode="numeric"
              pattern="[0-9]{10,15}"
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Email (optional)</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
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
              className="w-full border rounded px-3 py-2"
              value={form.city}
              onChange={(e) => update("city", e.target.value as City)}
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
              className="w-full border rounded px-3 py-2"
              value={form.propertyType}
              onChange={(e) =>
                update("propertyType", e.target.value as PropertyType)
              }
            >
              {PROPERTY_TYPE_OPTIONS.map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>
          {bhkRequired && (
            <div>
              <label className="block text-sm mb-1">
                BHK{" "}
                <span className="text-red-600" aria-hidden>
                  *
                </span>
              </label>
              <select
                className="w-full border rounded px-3 py-2"
                value={form.bhk ?? ""}
                onChange={(e) =>
                  update(
                    "bhk",
                    (e.target.value || undefined) as BHK | undefined
                  )
                }
                required={bhkRequired}
              >
                <option value="">Select</option>
                <option value="Studio">Studio</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm mb-1">
              Purpose{" "}
              <span className="text-red-600" aria-hidden>
                *
              </span>
            </label>
            <select
              className="w-full border rounded px-3 py-2"
              value={form.purpose}
              onChange={(e) => update("purpose", e.target.value as Purpose)}
            >
              {PURPOSE_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errors.purpose && (
              <p className="text-xs text-red-600 mt-1">{errors.purpose}</p>
            )}
          </div>
          <div>
            <label className="block text-sm mb-1">Budget min</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={form.budgetMin}
              onChange={(e) =>
                update(
                  "budgetMin",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value.replace(/[^0-9]/g, ""))
                )
              }
              inputMode="numeric"
              pattern="[0-9]*"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Budget max</label>
            <input
              className="w-full border rounded px-3 py-2"
              value={form.budgetMax}
              onChange={(e) =>
                update(
                  "budgetMax",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value.replace(/[^0-9]/g, ""))
                )
              }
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
              className="w-full border rounded px-3 py-2"
              value={form.timeline}
              onChange={(e) => update("timeline", e.target.value as Timeline)}
            >
              {TIMELINE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t === ">6m" ? "\u003e6m" : t}
                </option>
              ))}
            </select>
            {errors.timeline && (
              <p className="text-xs text-red-600 mt-1">{errors.timeline}</p>
            )}
          </div>
          <div>
            <label className="block text-sm mb-1">
              Source{" "}
              <span className="text-red-600" aria-hidden>
                *
              </span>
            </label>
            <select
              className="w-full border rounded px-3 py-2"
              value={form.source}
              onChange={(e) => update("source", e.target.value as Source)}
            >
              {SOURCE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {errors.source && (
              <p className="text-xs text-red-600 mt-1">{errors.source}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm mb-1">Notes</label>
          <textarea
            className="w-full border rounded px-3 py-2"
            rows={4}
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Tags</label>
          <TagInput
            value={form.tags}
            onChange={(tags) => update("tags", tags)}
            placeholder="Type to search, Enter to add"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}
