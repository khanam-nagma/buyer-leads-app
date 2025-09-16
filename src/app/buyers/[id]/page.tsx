import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import EditForm from "./EditForm";

export default async function BuyerDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const buyer = await prisma.buyer.findUnique({
    where: { id: (await params).id },
    include: { history: { orderBy: { changedAt: "desc" }, take: 5 } },
  });
  if (!buyer) return notFound();
  const history = buyer.history;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Buyer</h1>
        <Link className="underline" href="/buyers">
          Back
        </Link>
      </div>

      <EditForm
        buyer={{ ...buyer, updatedAt: buyer.updatedAt.toISOString() }}
      />

      <div>
        <h2 className="text-lg font-semibold mb-2">Recent changes</h2>
        {history.length === 0 && (
          <p className="text-sm text-gray-500">No history yet</p>
        )}
        <ul className="space-y-2">
          {history.map((h) => (
            <li key={h.id} className="text-sm border rounded p-2">
              <div className="text-gray-600">
                {new Date(h.changedAt).toLocaleString()}
              </div>
              <pre className="whitespace-pre-wrap text-xs">
                {JSON.stringify(h.diff, null, 2)}
              </pre>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
