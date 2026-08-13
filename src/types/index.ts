export type Tutor = {
  id: string;
  name: string;
  email: string;
  bio: string;
  subjects: string[];
  hourly_rate_cents: number;
  photo_url: string | null;
  meeting_link: string;
  curriculums: string[];
  age_ranges: string[];
  auth_user_id: string | null;
  created_at: string;
};

export type Curriculum = "ib" | "a-level" | "igcse" | "gcse";

export type Application = {
  id: string;
  student_name: string;
  student_email: string;
  curriculum: Curriculum;
  subject: string;
  age_range: string;
  message: string;
  preferred_tutor_id: string | null;
  status: "pending" | "matched" | "declined";
  matched_tutor_id: string | null;
  matched_at: string | null;
  created_at: string;
};

export type SessionStatus =
  | "scheduled"
  | "completed"
  | "student_no_show"
  | "tutor_no_show"
  | "cancelled";

export type TutoringSession = {
  id: string;
  tutor_id: string;
  application_id: string;
  scheduled_at: string;
  duration_minutes: number;
  rate_cents: number;
  status: SessionStatus;
  payment_status: "unpaid" | "invoiced" | "paid";
  stripe_session_id: string | null;
  tutor_paid_at: string | null;
  created_at: string;
};
