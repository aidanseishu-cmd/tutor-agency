"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MarkPaidButton({ sessionIds }: { sessionIds: string[] }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleClick() {
    setSubmitting(true);
    await fetch("/api/admin/sessions/mark-paid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_ids: sessionIds }),
    });
    router.refresh();
  }

  return (
    <button
      onClick={handleClick}
      disabled={submitting}
      className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
    >
      {submitting ? "Marking…" : `Mark ${sessionIds.length} session${sessionIds.length > 1 ? "s" : ""} as paid out`}
    </button>
  );
}
