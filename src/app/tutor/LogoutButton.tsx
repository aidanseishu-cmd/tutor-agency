"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        await fetch("/api/tutor/logout", { method: "POST" });
        router.push("/tutor/login");
        router.refresh();
      }}
      className="text-sm text-zinc-500 hover:underline"
    >
      Log out
    </button>
  );
}
