import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

// Resend's shared sandbox sender — swap for a verified domain address once one is set up.
export const FROM_EMAIL = "TutorHub <onboarding@resend.dev>";
