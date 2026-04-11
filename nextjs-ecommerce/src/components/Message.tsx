"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Message() {
  const [message, setMessage] = useState<{ type: string; text: string } | null>(
    null
  );
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const msg = params.get("message");
    const type = params.get("type");

    if (msg) {
      setMessage({ type: type || "info", text: msg });
      const url = new URL(window.location.href);
      url.searchParams.delete("message");
      url.searchParams.delete("type");
      router.replace(url.pathname + url.search);
    }
  }, [router]);

  if (!message) return null;

  const bgColor =
    message.type === "success"
      ? "bg-green-100 border-green-400 text-green-700"
      : message.type === "error"
      ? "bg-red-100 border-red-400 text-red-700"
      : "bg-blue-100 border-blue-400 text-blue-700";

  return (
    <div className={`${bgColor} border px-4 py-3 rounded mb-4`}>
      {message.text}
    </div>
  );
}
