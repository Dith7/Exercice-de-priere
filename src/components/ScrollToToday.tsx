"use client";

import { useEffect } from "react";

export function ScrollToToday() {
  useEffect(() => {
    document.getElementById("aujourdhui")?.scrollIntoView({ block: "center" });
  }, []);
  return null;
}
