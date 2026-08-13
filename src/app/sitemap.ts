import type { MetadataRoute } from "next";
import { CURRICULUMS } from "@/lib/curriculums";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tutor-agency.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/apply`, changeFrequency: "monthly", priority: 0.8 },
    ...CURRICULUMS.map((c) => ({
      url: `${SITE_URL}/curriculum/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ];
}
