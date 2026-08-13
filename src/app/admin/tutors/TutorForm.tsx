"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tutor } from "@/types";
import { CURRICULUMS, AGE_RANGES } from "@/lib/curriculums";

export default function TutorForm({ tutor }: { tutor?: Tutor }) {
  const router = useRouter();
  const [name, setName] = useState(tutor?.name ?? "");
  const [email, setEmail] = useState(tutor?.email ?? "");
  const [bio, setBio] = useState(tutor?.bio ?? "");
  const [subjects, setSubjects] = useState(tutor?.subjects?.join(", ") ?? "");
  const [rate, setRate] = useState(
    tutor ? String(tutor.hourly_rate_cents / 100) : ""
  );
  const [meetingLink, setMeetingLink] = useState(tutor?.meeting_link ?? "");
  const [curriculums, setCurriculums] = useState<string[]>(tutor?.curriculums ?? []);
  const [ageRanges, setAgeRanges] = useState<string[]>(tutor?.age_ranges ?? []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function toggle(list: string[], setList: (v: string[]) => void, value: string) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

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
        email,
        bio,
        subjects,
        hourly_rate_cents: Math.round(parseFloat(rate) * 100),
        meeting_link: meetingLink,
        curriculums,
        age_ranges: ageRanges,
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
        <label className="mb-1 block text-sm font-medium">Email</label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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
      <div>
        <label className="mb-1 block text-sm font-medium">Curriculums taught</label>
        <div className="flex flex-wrap gap-3">
          {CURRICULUMS.map((c) => (
            <label key={c.slug} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={curriculums.includes(c.slug)}
                onChange={() => toggle(curriculums, setCurriculums, c.slug)}
              />
              {c.label}
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Age ranges</label>
        <div className="flex flex-wrap gap-3">
          {AGE_RANGES.map((range) => (
            <label key={range} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={ageRanges.includes(range)}
                onChange={() => toggle(ageRanges, setAgeRanges, range)}
              />
              {range}
            </label>
          ))}
        </div>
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
