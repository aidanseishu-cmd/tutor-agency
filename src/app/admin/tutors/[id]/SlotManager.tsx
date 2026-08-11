"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TutorSlot } from "@/types";

function formatSlot(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function SlotManager({
  tutorId,
  slots,
}: {
  tutorId: string;
  slots: TutorSlot[];
}) {
  const router = useRouter();
  const [startsAt, setStartsAt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!startsAt) return;
    setSubmitting(true);
    setError("");

    const start = new Date(startsAt);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const res = await fetch(`/api/admin/tutors/${tutorId}/slots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Couldn't add slot.");
      setSubmitting(false);
      return;
    }

    setStartsAt("");
    setSubmitting(false);
    router.refresh();
  }

  async function handleDelete(slotId: string) {
    await fetch(`/api/admin/slots/${slotId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <ul className="mb-4 space-y-2">
        {slots.map((slot) => (
          <li
            key={slot.id}
            className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700"
          >
            <span>
              {formatSlot(slot.starts_at)}
              {slot.is_booked && (
                <span className="ml-2 text-xs text-zinc-500">(booked)</span>
              )}
            </span>
            {!slot.is_booked && (
              <button
                onClick={() => handleDelete(slot.id)}
                className="text-xs text-red-600 hover:underline dark:text-red-400"
              >
                Remove
              </button>
            )}
          </li>
        ))}
        {slots.length === 0 && (
          <li className="text-sm text-zinc-500">No slots yet.</li>
        )}
      </ul>

      <form onSubmit={handleAdd} className="flex items-end gap-3">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium">
            Add a 1-hour slot
          </label>
          <input
            required
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
        >
          Add
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
