"use client";
import { api } from "@/lib/api";

export function LogoutButton() {
  return (
    <button
      type="button"
      className="hover:text-orange"
      onClick={async () => {
        await api("/auth/logout", { method: "POST" }).catch(() => {});
        window.location.href = "/member/masuk";
      }}
    >
      Keluar
    </button>
  );
}
