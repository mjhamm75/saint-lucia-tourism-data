"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { api } from "@/lib/api"

/** Sends the visitor to their home screen, or to the login page. */
export default function Home() {
  const router = useRouter()
  useEffect(() => {
    api.me().then((me) => {
      if (!me) router.replace("/login")
      else router.replace(me.role === "ANALYST" ? "/ministry" : "/business")
    })
  }, [router])
  return null
}
