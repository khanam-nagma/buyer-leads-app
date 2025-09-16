"use client";
import { useEffect, useState } from "react";

type Toast = {
  id: number;
  type: "success" | "error" | "info";
  message: string;
};

export default function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let idCounter = 1;
    function onToast(e: Event) {
      const detail = (e as CustomEvent).detail as {
        type?: string;
        message?: string;
      };
      if (!detail?.message) return;
      const toast: Toast = {
        id: idCounter++,
        type: (detail.type as Toast["type"]) || "info",
        message: String(detail.message),
      };
      setToasts((t) => [...t, toast]);
      setTimeout(() => {
        setToasts((t) => t.filter((x) => x.id !== toast.id));
      }, 3500);
    }
    window.addEventListener("toast", onToast as EventListener);
    return () => window.removeEventListener("toast", onToast as EventListener);
  }, []);

  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`min-w-[240px] max-w-[360px] rounded border px-3 py-2 text-sm shadow ${
            t.type === "success"
              ? "bg-green-50 border-green-200 text-green-800"
              : t.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-gray-50 border-gray-200 text-gray-800"
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
