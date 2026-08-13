export const CURRICULUMS = [
  {
    slug: "ib",
    label: "IB Diploma",
    seoTitle: "IB Tutor | One-on-One IB Diploma Tutoring",
    seoDescription:
      "Find a vetted IB Diploma tutor for HL and SL subjects, from Maths and Sciences to Languages and Humanities. Apply and get matched with the right tutor.",
    intro:
      "One-on-one tutoring for the IB Diploma Programme — HL and SL, across Group 1 through Group 6 subjects.",
  },
  {
    slug: "a-level",
    label: "A-Level",
    seoTitle: "A-Level Tutor | One-on-One A-Level Tutoring",
    seoDescription:
      "Find a vetted A-Level tutor across Maths, Sciences, Humanities, and more. Apply and get matched with the right tutor for your exam board.",
    intro:
      "One-on-one tutoring for A-Level students, matched to your exam board and subject combination.",
  },
  {
    slug: "igcse",
    label: "IGCSE",
    seoTitle: "IGCSE Tutor | One-on-One IGCSE Tutoring",
    seoDescription:
      "Find a vetted IGCSE tutor for Cambridge and Edexcel International GCSE subjects. Apply and get matched with the right tutor.",
    intro:
      "One-on-one tutoring for IGCSE students studying Cambridge or Edexcel International syllabuses.",
  },
  {
    slug: "gcse",
    label: "GCSE",
    seoTitle: "GCSE Tutor | One-on-One GCSE Tutoring",
    seoDescription:
      "Find a vetted GCSE tutor across core and optional subjects. Apply and get matched with the right tutor to help you hit your grades.",
    intro:
      "One-on-one tutoring for GCSE students across core and optional subjects.",
  },
] as const;

export type CurriculumSlug = (typeof CURRICULUMS)[number]["slug"];

export const AGE_RANGES = ["11-14", "14-16", "16-18"] as const;

export function curriculumLabel(slug: string) {
  return CURRICULUMS.find((c) => c.slug === slug)?.label ?? slug;
}

export function getCurriculum(slug: string) {
  return CURRICULUMS.find((c) => c.slug === slug);
}
