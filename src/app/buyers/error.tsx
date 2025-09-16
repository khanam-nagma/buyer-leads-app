"use client";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
      <p className="mb-4 text-sm text-gray-600">{error.message}</p>
      <button className="px-4 py-2 rounded border" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
