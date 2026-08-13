"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TutoringSession } from "@/types";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const STATUS_STYLES: Record<string, string> = {
  scheduled: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  student_no_show: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  tutor_no_show: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

function SessionRow({ session }: { session: TutoringSession }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function updateStatus(status: string) {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/tutor/sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Couldn't update this session.");
      setBusy(false);
      return;
    }
    if (data.warning) setError(data.warning);
    router.refresh();
  }

  async function regenerateLink() {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/tutor/sessions/${session.id}/regenerate-link`, {
      method: "POST",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Couldn't generate a new payment link.");
      setBusy(false);
      return;
    }
    setError(`New payment link emailed to the student.`);
    setBusy(false);
  }

  return (
    <div className="rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>
          {formatDateTime(session.scheduled_at)} · {session.duration_minutes} min
        </span>
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_STYLES[session.status]}`}
        >
          {session.status.replace("_", " ")}
        </span>
      </div>
      {session.status === "scheduled" && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            disabled={busy}
            onClick={() => updateStatus("completed")}
            className="rounded-full bg-black px-3 py-1 text-xs font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            Mark completed
          </button>
          <button
            disabled={busy}
            onClick={() => updateStatus("student_no_show")}
            className="rounded-full border border-zinc-200 px-3 py-1 text-xs dark:border-zinc-700"
          >
            Student no-show
          </button>
          <button
            disabled={busy}
            onClick={() => updateStatus("tutor_no_show")}
            className="rounded-full border border-zinc-200 px-3 py-1 text-xs dark:border-zinc-700"
          >
            I missed it
          </button>
          <button
            disabled={busy}
            onClick={() => updateStatus("cancelled")}
            className="rounded-full border border-zinc-200 px-3 py-1 text-xs dark:border-zinc-700"
          >
            Cancel
          </button>
        </div>
      )}
      {session.status === "completed" && session.payment_status !== "paid" && (
        <div className="mt-2">
          <span className="text-xs text-zinc-500">
            Payment {session.payment_status} —{" "}
          </span>
          <button
            disabled={busy}
            onClick={regenerateLink}
            className="text-xs text-zinc-500 underline"
          >
            resend payment link
          </button>
        </div>
      )}
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export default function SessionManager({
  applicationId,
  sessions,
}: {
  applicationId: string;
  sessions: TutoringSession[];
}) {
  const router = useRouter();
  const [scheduledAt, setScheduledAt] = useState("");
  const [duration, setDuration] = useState("60");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!scheduledAt) return;
    setSubmitting(true);
    setError("");

    const res = await fetch("/api/tutor/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        application_id: applicationId,
        scheduled_at: new Date(scheduledAt).toISOString(),
        duration_minutes: parseInt(duration, 10),
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Couldn't log this session.");
      setSubmitting(false);
      return;
    }

    setScheduledAt("");
    setSubmitting(false);
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="mt-3 space-y-2">
      {sessions.map((session) => (
        <SessionRow key={session.id} session={session} />
      ))}

      {open ? (
        <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-2 pt-1">
          <div>
            <label className="mb-1 block text-xs font-medium">Date &amp; time</label>
            <input
              required
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-transparent px-2 py-1 text-sm dark:border-zinc-700"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Minutes</label>
            <input
              type="number"
              min="15"
              step="15"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-20 rounded-lg border border-zinc-200 bg-transparent px-2 py-1 text-sm dark:border-zinc-700"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-black px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            Log session
          </button>
        </form>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="text-xs text-zinc-500 underline"
        >
          + Log a session
        </button>
      )}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
