"use client";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type Me } from "@/lib/api";

export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setMe(await api<Me>("/me"));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) window.location.href = "/member/masuk";
      else setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  return { me, error, reload, setMe };
}
