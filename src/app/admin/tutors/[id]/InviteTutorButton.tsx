"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function InviteTutorButton({
  tutorId,
  hasLogin,
}: {
  tutorId: string;
  hasLogin: boolean;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  if (hasLogin) {
    return (
      <p className="text-sm text-emerald-700 dark:text-emerald-400">
        This tutor has a dashboard login.
      </p>
    );
  }

  async function handleInvite() {
    setSubmitting(true);
    setMessage("");

    const res = await fetch(`/api/admin/tutors/${tutorId}/invite`, { method: "POST" });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setMessage(data.error ?? "Couldn't create a login for this tutor.");
      setSubmitting(false);
      return;
    }

    setMessage(data.warning ?? "Login created — credentials emailed to the tutor.");
    setSubmitting(false);
    router.refresh();
  }

  return (
    <div>
      <button
        onClick={handleInvite}
        disabled={submitting}
        className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-zinc-700"
      >
        {submitting ? "Creating login…" : "Create dashboard login"}
      </button>
      {message && <p className="mt-2 text-sm text-zinc-500">{message}</p>}
    </div>
  );
}
