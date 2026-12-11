"use client"

import { createContext, useContext } from "react"
import type { Me } from "@/lib/types"

export const MeContext = createContext<Me | null>(null)

/** The logged-in user. Only use inside the (app) layout, which guarantees someone is logged in. */
export function useMe(): Me {
  const me = useContext(MeContext)
  if (!me) throw new Error("useMe() used outside the app layout")
  return me
}
