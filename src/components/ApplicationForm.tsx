"use client";

import { useState } from "react";
import { CURRICULUMS, AGE_RANGES } from "@/lib/curriculums";

export default function ApplicationForm({
  tutorId,
  tutorSubjects,
  defaultCurriculum,
  heading = "Apply for a tutor",
}: {
  tutorId?: string;
  tutorSubjects?: string[];
  defaultCurriculum?: string;
  heading?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [curriculum, setCurriculum] = useState(defaultCurriculum ?? "");
  const [subject, setSubject] = useState(tutorSubjects?.[0] ?? "");
  const [ageRange, setAgeRange] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "submitted" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_name: name,
        student_email: email,
        curriculum,
        subject,
        age_range: ageRange,
        message,
        preferred_tutor_id: tutorId ?? null,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErrorMessage(data.error ?? "Something went wrong. Please try again.");
      setStatus("error");
      return;
    }

    setStatus("submitted");
  }

  if (status === "submitted") {
    return (
      <div className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
        Application received! We&apos;ll review it and get back to you by email once
        we&apos;ve confirmed a match.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-3">
      <h2 className="mb-1 text-lg font-semibold">{heading}</h2>
      <div>
        <label className="mb-1 block text-sm font-medium">Your name</label>
        <input
          required
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Your email</label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Curriculum</label>
        <select
          required
          value={curriculum}
          onChange={(e) => setCurriculum(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        >
          <option value="" disabled>
            Select a curriculum
          </option>
          {CURRICULUMS.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Subject</label>
        <input
          required
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Maths, Physics, English Literature"
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Age range</label>
        <select
          required
          value={ageRange}
          onChange={(e) => setAgeRange(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        >
          <option value="" disabled>
            Select an age range
          </option>
          {AGE_RANGES.map((range) => (
            <option key={range} value={range}>
              {range}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">
          Anything else we should know? (optional)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
        />
      </div>
      {status === "error" && (
        <p className="text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
      )}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="rounded-full bg-black px-5 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {status === "submitting" ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}
