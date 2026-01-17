"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import AuditExecution from "@/components/modules/audit-execution"
import FindingsRemediation from "@/components/modules/findings-remediation"
import ReportsAnalytics from "@/components/modules/reports-analytics"
import DashboardOverview from "@/components/dashboard/overview"

export default function Dashboard({ user }: { user: any }) {
  const [activeModule, setActiveModule] = useState("dashboard")
  const [stats, setStats] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [auditsRes, findingsRes, evidenceRes] = await Promise.all([
          supabase.from("audits").select("count(*)"),
          supabase.from("findings").select("count(*)"),
          supabase.from("evidence").select("count(*)"),
        ])

        setStats({
          totalAudits: auditsRes.count || 0,
          totalFindings: findingsRes.count || 0,
          totalEvidence: evidenceRes.count || 0,
        })
      } catch (err) {
        console.error("[v0] Error fetching stats:", err)
      }
    }

    fetchStats()
  }, [supabase])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-foreground">AuditSoft</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <Button onClick={handleLogout} variant="outline" size="sm">
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <nav className="w-64 bg-card border-r border-border min-h-[calc(100vh-80px)]">
          <div className="p-4 space-y-2">
            <NavLink active={activeModule === "dashboard"} onClick={() => setActiveModule("dashboard")}>
              Dashboard
            </NavLink>
            <NavLink active={activeModule === "audit-execution"} onClick={() => setActiveModule("audit-execution")}>
              Audit Execution
            </NavLink>
            <NavLink active={activeModule === "findings"} onClick={() => setActiveModule("findings")}>
              Findings & Remediation
            </NavLink>
            <NavLink active={activeModule === "reports"} onClick={() => setActiveModule("reports")}>
              Reports & Analytics
            </NavLink>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {activeModule === "dashboard" && <DashboardOverview stats={stats} />}
          {activeModule === "audit-execution" && <AuditExecution />}
          {activeModule === "findings" && <FindingsRemediation />}
          {activeModule === "reports" && <ReportsAnalytics />}
        </main>
      </div>
    </div>
  )
}

function NavLink({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
        active ? "bg-primary text-primary-foreground font-medium" : "text-foreground hover:bg-muted"
      }`}
    >
      {children}
    </button>
  )
}
