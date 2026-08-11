import { Tutor } from "@/types";

// Placeholder data until Supabase is wired up.
export const mockTutors: (Tutor & { rating: number })[] = [
  {
    id: "1",
    name: "Maria Chen",
    bio: "Former high school math teacher, 8 years tutoring algebra through calculus.",
    subjects: ["Math", "Calculus", "SAT Prep"],
    hourly_rate_cents: 4500,
    photo_url: null,
    meeting_link: "",
    created_at: new Date().toISOString(),
    rating: 4.9,
  },
  {
    id: "2",
    name: "James Okafor",
    bio: "CS grad student specializing in beginner-friendly programming lessons.",
    subjects: ["Python", "Web Development", "Computer Science"],
    hourly_rate_cents: 5000,
    photo_url: null,
    meeting_link: "",
    created_at: new Date().toISOString(),
    rating: 5.0,
  },
  {
    id: "3",
    name: "Sofia Reyes",
    bio: "Native Spanish speaker, certified language instructor for all levels.",
    subjects: ["Spanish", "ESL"],
    hourly_rate_cents: 3500,
    photo_url: null,
    meeting_link: "",
    created_at: new Date().toISOString(),
    rating: 4.8,
  },
];
