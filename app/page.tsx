'use client'

import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/offon/admin-shell'
import { AppShell } from '@/components/offon/app-shell'

export default function Page() {
  const [admin, setAdmin] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    setAdmin(new URLSearchParams(window.location.search).get('mode') === 'admin')
    setReady(true)
  }, [])
  if (!ready) return <div className="min-h-dvh bg-background" />
  return admin ? <AdminShell /> : <AppShell />
}
