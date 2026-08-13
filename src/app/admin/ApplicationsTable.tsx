"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Application, Tutor } from "@/types";
import { curriculumLabel } from "@/lib/curriculums";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function MatchRow({ application, tutors }: { application: Application; tutors: Tutor[] }) {
  const router = useRouter();
  const [tutorId, setTutorId] = useState(application.preferred_tutor_id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleMatch() {
    if (!tutorId) return;
    setSubmitting(true);
    setError("");

    const res = await fetch(`/api/admin/applications/${application.id}/match`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tutor_id: tutorId }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Couldn't match this application.");
      setSubmitting(false);
      return;
    }

    router.refresh();
  }

  const suggested = tutors.filter((t) => t.curriculums.includes(application.curriculum));
  const options = suggested.length > 0 ? suggested : tutors;

  return (
    <tr className="border-t border-zinc-200 dark:border-zinc-800">
      <td className="whitespace-nowrap px-4 py-2">
        {application.student_name}
        <div className="text-xs text-zinc-500">{application.student_email}</div>
      </td>
      <td className="whitespace-nowrap px-4 py-2">
        {curriculumLabel(application.curriculum)} — {application.subject}
        <div className="text-xs text-zinc-500">Age {application.age_range}</div>
      </td>
      <td className="whitespace-nowrap px-4 py-2 text-xs text-zinc-500">
        {formatDateTime(application.created_at)}
      </td>
      <td className="px-4 py-2">
        <div className="flex items-center gap-2">
          <select
            value={tutorId}
            onChange={(e) => setTutorId(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-transparent px-2 py-1 text-sm dark:border-zinc-700"
          >
            <option value="" disabled>
              Select a tutor
            </option>
            {options.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleMatch}
            disabled={!tutorId || submitting}
            className="whitespace-nowrap rounded-full bg-black px-3 py-1 text-xs font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            {submitting ? "Matching…" : "Match"}
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
      </td>
    </tr>
  );
}

export default function ApplicationsTable({
  applications,
  tutors,
}: {
  applications: Application[];
  tutors: Tutor[];
}) {
  if (applications.length === 0) {
    return (
      <p className="rounded-xl border border-zinc-200 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800">
        No pending applications.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-zinc-100 text-zinc-500 dark:bg-zinc-900">
          <tr>
            <th className="px-4 py-2 font-medium">Student</th>
            <th className="px-4 py-2 font-medium">Looking for</th>
            <th className="px-4 py-2 font-medium">Applied</th>
            <th className="px-4 py-2 font-medium">Match</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <MatchRow key={application.id} application={application} tutors={tutors} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
