"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function ReportsAnalytics() {
  const [reportData, setReportData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async () => {
    try {
      const [auditsRes, findingsRes, actionPlansRes] = await Promise.all([
        supabase
          .from("audits")
          .select("status")
          .then((res) => ({
            total: res.data?.length || 0,
            draft: res.data?.filter((a) => a.status === "draft").length || 0,
            inProgress: res.data?.filter((a) => a.status === "in_progress").length || 0,
            completed: res.data?.filter((a) => a.status === "completed").length || 0,
          })),
        supabase
          .from("findings")
          .select("severity, status")
          .then((res) => ({
            total: res.data?.length || 0,
            open: res.data?.filter((f) => f.status === "open").length || 0,
            closed: res.data?.filter((f) => f.status === "closed").length || 0,
            critical: res.data?.filter((f) => f.severity === "critical").length || 0,
          })),
        supabase
          .from("action_plans")
          .select("status")
          .then((res) => ({
            total: res.data?.length || 0,
            notStarted: res.data?.filter((ap) => ap.status === "not_started").length || 0,
            inProgress: res.data?.filter((ap) => ap.status === "in_progress").length || 0,
            completed: res.data?.filter((ap) => ap.status === "completed").length || 0,
          })),
      ])

      setReportData({
        audits: await auditsRes,
        findings: await findingsRes,
        actionPlans: await actionPlansRes,
      })
    } catch (err) {
      console.error("[v0] Error fetching report data:", err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center text-muted-foreground">Loading reports...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-foreground">Reports & Analytics</h2>
        <Button>Export Report</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">Audit Status</h3>
          <div className="space-y-4">
            <ReportMetric label="Total Audits" value={reportData?.audits?.total} />
            <ReportMetric label="In Progress" value={reportData?.audits?.inProgress} />
            <ReportMetric label="Completed" value={reportData?.audits?.completed} />
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">Findings Summary</h3>
          <div className="space-y-4">
            <ReportMetric label="Total Findings" value={reportData?.findings?.total} />
            <ReportMetric label="Open" value={reportData?.findings?.open} color="text-orange-600" />
            <ReportMetric label="Critical" value={reportData?.findings?.critical} color="text-destructive" />
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-6">Remediation Progress</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-primary">{reportData?.actionPlans?.completed}</p>
            <p className="text-muted-foreground text-sm mt-2">Completed</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-yellow-600">{reportData?.actionPlans?.inProgress}</p>
            <p className="text-muted-foreground text-sm mt-2">In Progress</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-muted-foreground">{reportData?.actionPlans?.notStarted}</p>
            <p className="text-muted-foreground text-sm mt-2">Not Started</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

function ReportMetric({
  label,
  value,
  color = "text-primary",
}: {
  label: string
  value: number
  color?: string
}) {
  return (
    <div className="flex justify-between items-center py-2">
      <span className="text-foreground">{label}</span>
      <span className={`text-2xl font-bold ${color}`}>{value}</span>
    </div>
  )
}
