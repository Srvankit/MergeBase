"use client";
import { useSyncExternalStore } from "react";
import type { Session } from "@/services/contracts/identity";
import { identity } from "@/services/providers/mock-identity";
const loading: Session = { state: "loading" };
export const useIdentity = () =>
  useSyncExternalStore(identity.subscribe, identity.current, () => loading);
export { identity };
