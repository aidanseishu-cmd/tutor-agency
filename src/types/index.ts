export type Tutor = {
  id: string;
  name: string;
  bio: string;
  subjects: string[];
  hourly_rate_cents: number;
  photo_url: string | null;
  meeting_link: string;
  created_at: string;
};

export type TutorSlot = {
  id: string;
  tutor_id: string;
  starts_at: string;
  ends_at: string;
  is_booked: boolean;
};

export type Booking = {
  id: string;
  tutor_id: string;
  slot_id: string;
  student_name: string;
  student_email: string;
  status: "pending" | "paid" | "cancelled";
  stripe_session_id: string | null;
  created_at: string;
};
