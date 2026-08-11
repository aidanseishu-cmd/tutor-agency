"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tutor } from "@/types";

export default function TutorForm({ tutor }: { tutor?: Tutor }) {
  const router = useRouter();
  const [name, setName] = useState(tutor?.name ?? "");
  const [bio, setBio] = useState(tutor?.bio ?? "");
  const [subjects, setSubjects] = useState(tutor?.subjects?.join(", ") ?? "");
  const [rate, setRate] = useState(
    tutor ? String(tutor.hourly_rate_cents / 100) : ""
  );
  const [meetingLink, setMeetingLink] = useState(tutor?.meeting_link ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const url = tutor ? `/api/admin/tutors/${tutor.id}` : "/api/admin/tutors";
    const method = tutor ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        bio,
        subjects,
        hourly_rate_cents: Math.round(parseFloat(rate) * 100),
        meeting_link: meetingLink,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      setSubmitting(false);
      return;
    }

    const { tutor: saved } = await res.json();
    router.push(`/admin/tutors/${saved.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="mb-1 block text-sm font-medium">Name</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Bio</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">
          Subjects (comma-separated)
        </label>
        <input
          value={subjects}
          onChange={(e) => setSubjects(e.target.value)}
          placeholder="Math, Calculus, SAT Prep"
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Hourly rate (USD)</label>
        <input
          required
          type="number"
          min="1"
          step="1"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">
          Meeting link (Zoom/Meet)
        </label>
        <input
          value={meetingLink}
          onChange={(e) => setMeetingLink(e.target.value)}
          placeholder="https://meet.google.com/..."
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-black px-5 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {submitting ? "Saving…" : tutor ? "Save changes" : "Add tutor"}
      </button>
    </form>
  );
}
