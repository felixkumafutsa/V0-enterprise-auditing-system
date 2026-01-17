"use client"

import { Card } from "@/components/ui/card"

export default function DashboardOverview({ stats }: { stats: any }) {
  return (
    <div>
      <h2 className="text-3xl font-bold text-foreground mb-8">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Audits" value={stats?.totalAudits || 0} description="Active and completed audits" />
        <StatCard title="Total Findings" value={stats?.totalFindings || 0} description="Open and closed findings" />
        <StatCard title="Evidence Items" value={stats?.totalEvidence || 0} description="Uploaded evidence documents" />
      </div>

      <Card className="p-6">
        <h3 className="text-xl font-semibold text-foreground mb-4">Quick Start Guide</h3>
        <ul className="space-y-3 text-foreground">
          <li className="flex gap-3">
            <span className="font-bold text-primary">1.</span>
            <span>Create audit programs and initiate audits in the Audit Execution module</span>
          </li>
          <li className="flex gap-3">
            <span className="font-bold text-primary">2.</span>
            <span>Upload evidence and complete fieldwork checklists during audit execution</span>
          </li>
          <li className="flex gap-3">
            <span className="font-bold text-primary">3.</span>
            <span>Document findings and create remediation action plans</span>
          </li>
          <li className="flex gap-3">
            <span className="font-bold text-primary">4.</span>
            <span>Generate reports and track remediation progress</span>
          </li>
        </ul>
      </Card>
    </div>
  )
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string
  value: number
  description: string
}) {
  return (
    <Card className="p-6">
      <p className="text-muted-foreground text-sm mb-2">{title}</p>
      <p className="text-4xl font-bold text-primary mb-2">{value}</p>
      <p className="text-muted-foreground text-xs">{description}</p>
    </Card>
  )
}
