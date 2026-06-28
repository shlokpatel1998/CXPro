"use client";

import React from "react";
import { DemoProvider } from "@/demo-state/DemoContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return <DemoProvider>{children}</DemoProvider>;
}
