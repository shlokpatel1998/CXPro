"use client";

import React, { createContext, useContext, useState } from "react";
import type { DemoState, DemoAction, DemoStep } from "./types";
import { demoReducer } from "./reducer";

interface DemoContextValue {
  state: DemoState;
  dispatch: (action: DemoAction) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

const INITIAL_STATE: DemoState = {
  currentStep: "onboarding" as DemoStep,
  persona: "oca",
  overlay: {},
};

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);

  function dispatch(action: DemoAction) {
    setState((prev) => {
      const result = demoReducer(prev.currentStep, action, prev.overlay);
      const nextPersona =
        action.kind === "switch-persona" ? action.persona : prev.persona;
      return {
        currentStep: result.nextStep,
        persona: nextPersona,
        overlay: result.fixtureOverlay,
      };
    });
  }

  return (
    <DemoContext.Provider value={{ state, dispatch }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemoState(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemoState must be used within DemoProvider");
  return ctx;
}
