"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

export default function AuditExecution() {
  const [audits, setAudits] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  })
  const supabase = createClient()

  useEffect(() => {
    fetchAudits()
  }, [])

  const fetchAudits = async () => {
    try {
      const { data } = await supabase.from("audits").select("*").order("created_at", { ascending: false })
      setAudits(data || [])
    } catch (err) {
      console.error("[v0] Error fetching audits:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAudit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const { error } = await supabase.from("audits").insert([
        {
          name: formData.name,
          description: formData.description,
          status: "draft",
          audit_period_start: new Date().toISOString().split("T")[0],
          audit_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        },
      ])

      if (error) throw error

      setFormData({ name: "", description: "" })
      setShowForm(false)
      fetchAudits()
    } catch (err: any) {
      console.error("[v0] Error creating audit:", err)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-foreground">Audit Execution</h2>
        <Button onClick={() => setShowForm(!showForm)}>{showForm ? "Cancel" : "New Audit"}</Button>
      </div>

      {showForm && (
        <Card className="p-6 mb-8">
          <h3 className="text-xl font-semibold text-foreground mb-4">Create New Audit</h3>
          <form onSubmit={handleCreateAudit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Audit Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Financial Controls Audit 2024"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Audit scope and objectives..."
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground"
                rows={3}
              />
            </div>
            <Button type="submit">Create Audit</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="text-center text-muted-foreground">Loading audits...</div>
      ) : audits.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No audits yet. Create one to get started!</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {audits.map((audit) => (
            <Card key={audit.id} className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{audit.name}</h3>
                  <p className="text-muted-foreground text-sm mt-1">{audit.description}</p>
                  <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
                    <span>
                      Status: <span className="font-medium">{audit.status}</span>
                    </span>
                    <span>
                      Period: {audit.audit_period_start} to {audit.audit_period_end}
                    </span>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  View
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
