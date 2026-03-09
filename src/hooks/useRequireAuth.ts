"use client";

import { useEffect, useState } from "react";
import { getToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

export function useRequireAuth() {
  const router = useRouter();
  const [ready, setReady] = useState<null | boolean>(null);

  useEffect(() => {
    // defer to avoid "sync setState in effect" lint complaints
    queueMicrotask(() => {
      const t = getToken();
      if (!t) {
        setReady(false);
        router.replace("/login");
        return;
      }
      setReady(true);
    });
  }, [router]);

  return { ready };
}