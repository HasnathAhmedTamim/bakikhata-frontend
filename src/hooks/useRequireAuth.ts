"use client";

import { useEffect, useState } from "react";
import { getToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

export function useRequireAuth() {
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const t = getToken();
    if (!t) {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

  return { ready };
}