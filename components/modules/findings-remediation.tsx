"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

export default function FindingsRemediation() {
  const [findings, setFindings] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    severity: "medium",
  })
  const supabase = createClient()

  useEffect(() => {
    fetchFindings()
  }, [])

  const fetchFindings = async () => {
    try {
      const { data } = await supabase.from("findings").select("*").order("created_at", { ascending: false })
      setFindings(data || [])
    } catch (err) {
      console.error("[v0] Error fetching findings:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateFinding = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const { error } = await supabase.from("findings").insert([
        {
          title: formData.title,
          description: formData.description,
          severity: formData.severity,
          status: "open",
        },
      ])

      if (error) throw error

      setFormData({ title: "", description: "", severity: "medium" })
      setShowForm(false)
      fetchFindings()
    } catch (err: any) {
      console.error("[v0] Error creating finding:", err)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-destructive/10 text-destructive"
      case "high":
        return "bg-orange-100 text-orange-900"
      case "medium":
        return "bg-yellow-100 text-yellow-900"
      default:
        return "bg-green-100 text-green-900"
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-foreground">Findings & Remediation</h2>
        <Button onClick={() => setShowForm(!showForm)}>{showForm ? "Cancel" : "New Finding"}</Button>
      </div>

      {showForm && (
        <Card className="p-6 mb-8">
          <h3 className="text-xl font-semibold text-foreground mb-4">Log New Finding</h3>
          <form onSubmit={handleCreateFinding} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Finding Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Inadequate Controls"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed description of the finding..."
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <Button type="submit">Create Finding</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="text-center text-muted-foreground">Loading findings...</div>
      ) : findings.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No findings logged yet.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {findings.map((finding) => (
            <Card key={finding.id} className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-foreground">{finding.title}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityColor(finding.severity)}`}
                    >
                      {finding.severity.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-3">{finding.description}</p>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>
                      Status: <span className="font-medium">{finding.status}</span>
                    </span>
                    <span>Created: {new Date(finding.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Create Action Plan
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
