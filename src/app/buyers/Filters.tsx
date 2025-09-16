"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CITY_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  TIMELINE_OPTIONS,
} from "@/types/buyer";

function debounce<T extends (...args: any[]) => void>(fn: T, wait: number) {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...args: Parameters<T>) => {
    if (t) clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

export default function Filters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  };

  const onSearch = debounce((value: string) => {
    updateParam("q", value);
  }, 300);

  return (
    <div className="grid md:grid-cols-6 gap-3 mb-4">
      <input
        defaultValue={searchParams.get("q") ?? ""}
        placeholder="Search name, phone, email"
        className="border rounded px-3 py-2 md:col-span-2"
        onChange={(e) => onSearch(e.target.value)}
      />
      <select
        defaultValue={searchParams.get("city") ?? ""}
        className="border rounded px-3 py-2"
        onChange={(e) => updateParam("city", e.target.value)}
      >
        <option value="">All cities</option>
        {CITY_OPTIONS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        defaultValue={searchParams.get("propertyType") ?? ""}
        className="border rounded px-3 py-2"
        onChange={(e) => updateParam("propertyType", e.target.value)}
      >
        <option value="">All types</option>
        {PROPERTY_TYPE_OPTIONS.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <select
        defaultValue={searchParams.get("status") ?? ""}
        className="border rounded px-3 py-2"
        onChange={(e) => updateParam("status", e.target.value)}
      >
        <option value="">All status</option>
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
      <select
        defaultValue={searchParams.get("timeline") ?? ""}
        className="border rounded px-3 py-2"
        onChange={(e) => updateParam("timeline", e.target.value)}
      >
        <option value="">All timelines</option>
        {TIMELINE_OPTIONS.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );
}
