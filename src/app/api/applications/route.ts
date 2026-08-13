import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { withRetry } from "@/lib/with-retry";
import { CURRICULUMS } from "@/lib/curriculums";

const VALID_CURRICULUMS = CURRICULUMS.map((c) => c.slug) as string[];

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    student_name,
    student_email,
    curriculum,
    subject,
    age_range,
    message,
    preferred_tutor_id,
  } = body as {
    student_name?: string;
    student_email?: string;
    curriculum?: string;
    subject?: string;
    age_range?: string;
    message?: string;
    preferred_tutor_id?: string;
  };

  if (
    !student_name?.trim() ||
    !student_email?.trim() ||
    !curriculum ||
    !VALID_CURRICULUMS.includes(curriculum) ||
    !subject?.trim() ||
    !age_range?.trim()
  ) {
    return Response.json({ error: "Missing or invalid required fields" }, { status: 400 });
  }

  const { data: application, error } = await withRetry(() =>
    supabaseAdmin
      .from("applications")
      .insert({
        student_name: student_name.trim(),
        student_email: student_email.trim(),
        curriculum,
        subject: subject.trim(),
        age_range: age_range.trim(),
        message: message?.trim() ?? "",
        preferred_tutor_id: preferred_tutor_id || null,
      })
      .select()
      .single()
  );

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ application }, { status: 201 });
}
