import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { City, PropertyType, Timeline } from "@/types/buyer";
import { timelineFromPrisma } from "@/types/buyer";
import { $Enums } from "@prisma/client";
import Filters from "./Filters";

type SearchParams = {
  page?: string;
  q?: string;
  city?: City;
  propertyType?: PropertyType;
  status?:
    | "New"
    | "Qualified"
    | "Contacted"
    | "Visited"
    | "Negotiation"
    | "Converted"
    | "Dropped";
  timeline?: Timeline;
};

export const dynamic = "force-dynamic";

export default async function BuyersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const pageSize = 10;
  const pageIndex = Math.max(0, Number(sp.page ?? 1) - 1);
  const where: any = {};

  if (sp.city) where.city = sp.city;
  if (sp.propertyType) where.propertyType = sp.propertyType;
  if (sp.status) where.status = sp.status;
  if (sp.timeline) {
    const timelineMap: Record<Timeline, $Enums.Timeline> = {
      "0-3m": "ZERO_TO_3M",
      "3-6m": "THREE_TO_6M",
      ">6m": "GT_6M",
      Exploring: "Exploring",
    } as const;
    where.timeline = timelineMap[sp.timeline];
  }
  if (sp.q) {
    const q = sp.q.trim();
    if (q) {
      where.OR = [
        { fullName: { contains: q } },
        { phone: { contains: q } },
        { email: { contains: q } },
      ];
    }
  }

  const [total, rows] = await Promise.all([
    prisma.buyer.count({ where }),
    prisma.buyer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: pageIndex * pageSize,
      take: pageSize,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Buyers</h1>
        <div className="flex gap-2">
          <Link className="px-3 py-2 rounded border" href="/buyers/import">
            Import CSV
          </Link>
          <Link
            className="px-3 py-2 rounded border"
            href={{
              pathname: "/api/buyers/export",
              query: sp as any,
            }}
          >
            Export CSV
          </Link>
          <Link
            className="px-3 py-2 rounded bg-black text-white"
            href="/buyers/new"
          >
            New
          </Link>
        </div>
      </div>

      <Filters />

      <div className="overflow-x-auto border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-3 py-2">Name</th>
              <th className="text-left px-3 py-2">Phone</th>
              <th className="text-left px-3 py-2">City</th>
              <th className="text-left px-3 py-2">Property</th>
              <th className="text-left px-3 py-2">Budget</th>
              <th className="text-left px-3 py-2">Timeline</th>
              <th className="text-left px-3 py-2">Status</th>
              <th className="text-left px-3 py-2">Updated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-6 text-center text-gray-500">
                  No buyers found
                </td>
              </tr>
            )}
            {rows.map((b) => (
              <tr key={b.id} className="border-t">
                <td className="px-3 py-2">{b.fullName}</td>
                <td className="px-3 py-2">{b.phone}</td>
                <td className="px-3 py-2">{b.city}</td>
                <td className="px-3 py-2">{b.propertyType}</td>
                <td className="px-3 py-2">
                  {b.budgetMin ?? "-"} – {b.budgetMax ?? "-"}
                </td>
                <td className="px-3 py-2">
                  {timelineFromPrisma(b.timeline as any)}
                </td>
                <td className="px-3 py-2">{b.status}</td>
                <td className="px-3 py-2">
                  {new Date(b.updatedAt).toLocaleString()}
                </td>
                <td className="px-3 py-2 text-right">
                  <Link className="underline" href={`/buyers/${b.id}`}>
                    View / Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={pageIndex + 1}
        totalPages={totalPages}
        searchParams={sp}
      />
    </div>
  );
}

function buildQuery(params: Record<string, string | undefined>) {
  const qp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v && v.length) qp.set(k, v);
  });
  return `?${qp.toString()}`;
}

function Pagination({
  page,
  totalPages,
  searchParams,
}: {
  page: number;
  totalPages: number;
  searchParams: any;
}) {
  const prevPage = Math.max(1, page - 1);
  const nextPage = Math.min(totalPages, page + 1);
  const baseParams = { ...searchParams };
  const disablePrev = page <= 1;
  const disableNext = page >= totalPages || totalPages <= 1;
  return (
    <div className="flex items-center gap-2 justify-center mt-4">
      {disablePrev ? (
        <span
          className="px-3 py-1 border rounded opacity-50 cursor-not-allowed"
          aria-disabled
        >
          Prev
        </span>
      ) : (
        <Link
          className="px-3 py-1 border rounded"
          href={buildQuery({ ...baseParams, page: String(prevPage) })}
        >
          Prev
        </Link>
      )}
      <span className="text-sm">
        Page {page} of {totalPages}
      </span>
      {disableNext ? (
        <span
          className="px-3 py-1 border rounded opacity-50 cursor-not-allowed"
          aria-disabled
        >
          Next
        </span>
      ) : (
        <Link
          className="px-3 py-1 border rounded"
          href={buildQuery({ ...baseParams, page: String(nextPage) })}
        >
          Next
        </Link>
      )}
    </div>
  );
}

// Filters moved to client component ./Filters
