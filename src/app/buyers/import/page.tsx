"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export default function ImportPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f && f.name.toLowerCase().endsWith(".csv")) setFile(f);
  }

  function onDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(true);
  }

  function onDragLeave() {
    setDragOver(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    const form = new FormData();
    form.set("file", file);
    setLoading(true);
    setResult(null);
    const res = await fetch("/api/buyers/import", {
      method: "POST",
      body: form,
    });
    const data = await res.json();
    setResult({ ok: res.ok, ...data });
    setLoading(false);
    if (res.ok) {
      router.push("/buyers");
    }
  }

  const fileInfo = useMemo(() => {
    if (!file) return "No file selected";
    const kb = Math.round(file.size / 1024);
    return `${file.name} • ${kb} KB`;
  }, [file]);

  return (
    <div className="min-h-[70vh] flex items-start justify-center p-6">
      <div className="w-full max-w-3xl">
        <h1 className="text-2xl font-semibold mb-2">Import Buyers (CSV)</h1>
        <p className="text-sm text-gray-600 mb-6">
          Max 200 rows. Required headers:{" "}
          <code>
            fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
          </code>
        </p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            className={`rounded border-2 border-dashed p-8 text-center transition ${
              dragOver ? "border-black bg-gray-50" : "border-gray-300"
            }`}
          >
            <div className="mb-3 font-medium">Drag & drop your CSV here</div>
            <div className="text-xs text-gray-600 mb-4">or</div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded bg-black text-white cursor-pointer">
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              Choose file
            </label>
            <div className="mt-3 text-sm text-gray-700">{fileInfo}</div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={!file || loading}
              className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
            >
              {loading ? "Importing..." : "Import"}
            </button>
            {file && (
              <button
                type="button"
                onClick={() => setFile(null)}
                className="px-3 py-2 rounded border"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        {result && (
          <div className="mt-6">
            {result.ok ? (
              <div className="mb-4 rounded border border-green-200 bg-green-50 text-green-800 p-3 text-sm">
                Imported <b>{result.inserted}</b> row(s) successfully.
              </div>
            ) : (
              <div className="mb-4 rounded border border-red-200 bg-red-50 text-red-800 p-3 text-sm">
                Import failed.{" "}
                {result.message || "Please fix the errors below and try again."}
              </div>
            )}

            {Array.isArray(result.errors) && result.errors.length > 0 && (
              <div className="overflow-x-auto border rounded">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2 w-24">Row #</th>
                      <th className="text-left px-3 py-2">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.errors.map((e: any, idx: number) => (
                      <tr key={idx} className="border-t">
                        <td className="px-3 py-2">{e.row}</td>
                        <td className="px-3 py-2 whitespace-pre-wrap">
                          {e.message}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 text-xs text-gray-600">
          <p className="mb-1 font-medium">Tips</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>
              Use exact enum values for city, propertyType, timeline, source,
              status.
            </li>
            <li>
              Leave <code>email</code>, <code>bhk</code>, <code>budgetMin</code>
              , <code>budgetMax</code>, <code>notes</code> empty if unknown.
            </li>
            <li>
              Multiple tags can be separated by the pipe character:{" "}
              <code>tag1|tag2</code>.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
