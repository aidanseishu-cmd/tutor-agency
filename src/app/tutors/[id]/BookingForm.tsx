"use client";

import { useState } from "react";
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

export default function BookingForm({ slots }: { slots: TutorSlot[] }) {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlotId) return;

    setStatus("submitting");
    setErrorMessage("");

    const bookingRes = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slot_id: selectedSlotId,
        student_name: name,
        student_email: email,
      }),
    });

    if (!bookingRes.ok) {
      const data = await bookingRes.json().catch(() => ({}));
      setErrorMessage(data.error ?? "Something went wrong. Please try again.");
      setStatus("error");
      return;
    }

    const { booking } = await bookingRes.json();

    const checkoutRes = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ booking_id: booking.id }),
    });

    if (!checkoutRes.ok) {
      const data = await checkoutRes.json().catch(() => ({}));
      setErrorMessage(data.error ?? "Couldn't start checkout. Please try again.");
      setStatus("error");
      return;
    }

    const { url } = await checkoutRes.json();
    window.location.href = url;
  }

  return (
    <>
      <h2 className="mt-8 mb-3 text-lg font-semibold">Pick a time</h2>
      {slots.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {slots.map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => setSelectedSlotId(slot.id)}
              className={`rounded-lg border px-4 py-3 text-sm font-medium transition ${
                selectedSlotId === slot.id
                  ? "border-black bg-zinc-100 dark:border-white dark:bg-zinc-800"
                  : "border-zinc-200 hover:border-black dark:border-zinc-700 dark:hover:border-white"
              }`}
            >
              {formatSlot(slot.starts_at)}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-500">
          No open times right now — check back soon.
        </p>
      )}

      {selectedSlotId && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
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
          {status === "error" && (
            <p className="text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
          )}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="rounded-full bg-black px-5 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            {status === "submitting" ? "Redirecting to payment…" : "Continue to payment"}
          </button>
        </form>
      )}
    </>
  );
}
