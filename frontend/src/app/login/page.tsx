"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Building2, Landmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api, USING_MOCKS } from "@/lib/api"
import { Logo } from "@/components/logo"

const DEMO_ACCOUNTS = [
  { username: "analyst", label: "Ministry Analyst", icon: Landmark },
  { username: "seagrape", label: "Sea Grape Hotel (Business User)", icon: Building2 },
]

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function logIn(name: string, pass: string) {
    setBusy(true)
    setError(null)
    try {
      await api.login(name, pass)
      const me = await api.me()
      router.replace(me?.role === "ANALYST" ? "/ministry" : "/business")
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-secondary to-background p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo className="size-12" />
          <div>
            <h1 className="text-xl font-semibold">Saint Lucia Tourism Data Platform</h1>
            <p className="text-sm text-muted-foreground">Monthly returns for accommodation establishments</p>
          </div>
        </div>

        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              logIn(username, password)
            }}
          >
            <CardHeader>
              <CardTitle>Log in</CardTitle>
              <CardDescription>Use the account the Ministry gave you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
            </CardContent>
            <CardFooter className="mt-4">
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Logging in…" : "Log in"}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <div className="space-y-2">
          <p className="text-center text-xs text-muted-foreground">
            Demo accounts{USING_MOCKS ? " (mock data, any password)" : " (password: password)"}
          </p>
          <div className="grid gap-2">
            {DEMO_ACCOUNTS.map(({ username: name, label, icon: Icon }) => (
              <Button key={name} variant="outline" disabled={busy} onClick={() => logIn(name, "password")}>
                <Icon /> {label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
