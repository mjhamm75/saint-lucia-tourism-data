"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { BarChart3, ClipboardCheck, FileText, Inbox, LayoutDashboard, LogOut, TrendingUp } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Logo } from "@/components/logo"
import { api, USING_MOCKS } from "@/lib/api"
import type { Me } from "@/lib/types"
import { MeContext } from "./me-context"

const NAV = {
  ANALYST: [
    { href: "/ministry", label: "Dashboard", icon: LayoutDashboard },
    { href: "/ministry/review", label: "Review queue", icon: Inbox },
    { href: "/ministry/compliance", label: "Compliance", icon: ClipboardCheck },
  ],
  BUSINESS: [
    { href: "/business", label: "My returns", icon: FileText },
    { href: "/business/performance", label: "My performance", icon: TrendingUp },
  ],
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [me, setMe] = useState<Me | null>(null)

  useEffect(() => {
    api.me().then((user) => {
      if (!user) router.replace("/login")
      else setMe(user)
    })
  }, [router])

  // Keep each role inside its own area.
  useEffect(() => {
    if (!me) return
    const home = me.role === "ANALYST" ? "/ministry" : "/business"
    if (!pathname.startsWith(home)) router.replace(home)
  }, [me, pathname, router])

  if (!me) return null

  const isActive = (href: string) => (href === "/ministry" || href === "/business" ? pathname === href : pathname.startsWith(href))

  return (
    <MeContext.Provider value={me}>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2 px-2 py-1.5">
              <Logo />
              <div className="leading-tight">
                <div className="text-sm font-semibold">Tourism Data</div>
                <div className="text-xs text-muted-foreground">Saint Lucia</div>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>{me.role === "ANALYST" ? "Ministry of Tourism" : me.establishment?.name}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV[me.role].map(({ href, label, icon: Icon }) => (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton isActive={isActive(href)} render={<Link href={href} />}>
                        <Icon />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <div className="px-2 text-xs text-muted-foreground">
              Logged in as <span className="font-medium text-foreground">{me.displayName}</span>
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={async () => {
                    await api.logout()
                    router.replace("/login")
                  }}
                >
                  <LogOut />
                  <span>Log out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4" />
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <BarChart3 className="size-4" aria-hidden />
              {me.role === "ANALYST" ? "Ministry workspace" : "Business workspace"}
            </span>
            {USING_MOCKS && (
              <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">Mock data</span>
            )}
          </header>
          <main className="mx-auto w-full max-w-6xl space-y-6 p-6">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </MeContext.Provider>
  )
}
