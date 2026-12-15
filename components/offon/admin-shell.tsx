'use client'

import { useEffect, useState } from 'react'
import { api, ApiError, getTelegram } from '@/lib/api'

type Stats = Record<string, unknown>
type UserRow = { id?: string; firstName?: string; telegramUsername?: string; addresses?: number; pro?: boolean; lastSeen?: string }
type UsersResponse = { total: number; items: UserRow[] }

export function AdminShell() {
  const [me, setMe] = useState<{ name?: string; id?: number } | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [users, setUsers] = useState<UsersResponse | null>(null)
  const [theme, setTheme] = useState<string>('off')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)

  const load = async () => {
    setBusy(true); setError(null)
    try {
      const [m, s, u, t] = await Promise.all([
        api<{ ok: boolean; id: number; name?: string }>('/api/admin/me'),
        api<Stats>('/api/admin/stats'),
        api<UsersResponse>('/api/admin/users?limit=20&sort=seen'),
        api<{ theme: string }>('/api/admin/theme'),
      ])
      setMe(m); setStats(s); setUsers(u); setTheme(t.theme)
    } catch (e) {
      setError(e instanceof ApiError && e.status === 403 ? 'Нет доступа администратора. Откройте Mini App из админ-бота.' : e instanceof Error ? e.message : 'Не удалось загрузить админ-панель')
    } finally { setBusy(false) }
  }

  useEffect(() => {
    getTelegram()?.ready?.(); getTelegram()?.expand?.(); load()
  }, [])

  const setSeason = async (value: string) => {
    await api('/api/admin/theme', { method: 'POST', body: JSON.stringify({ theme: value }) })
    setTheme(value)
  }

  return <main className="mx-auto min-h-dvh max-w-3xl px-4 py-6 text-foreground">
    <header className="mb-6 flex items-center justify-between gap-4">
      <div><p className="text-sm text-muted-foreground">offonsvitlo</p><h1 className="font-display text-3xl font-bold">Админ-панель</h1>{me && <p className="mt-1 text-sm text-muted-foreground">{me.name || 'Администратор'} · ID {me.id}</p>}</div>
      <button type="button" onClick={load} className="rounded-full bg-on px-4 py-2 font-medium text-on-foreground">Обновить</button>
    </header>
    {busy && !stats ? <div className="rounded-3xl border bg-card p-6">Загрузка админ-панели…</div> : error ? <div className="rounded-3xl border border-alert bg-card p-6 text-alert" role="alert">{error}</div> : <>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(stats || {}).slice(0, 8).map(([key, value]) => <div key={key} className="rounded-2xl border bg-card p-4"><p className="text-xs text-muted-foreground">{key}</p><p className="mt-1 text-2xl font-bold">{String(value)}</p></div>)}
      </section>
      <section className="mt-5 rounded-3xl border bg-card p-4"><h2 className="text-xl font-bold">Последние пользователи <span className="text-sm font-normal text-muted-foreground">({users?.total ?? 0})</span></h2><div className="mt-3 divide-y">{users?.items.map((u, i) => <div key={u.id || i} className="flex items-center justify-between gap-3 py-3"><div><p className="font-medium">{u.firstName || u.telegramUsername || u.id || 'Пользователь'}</p><p className="text-xs text-muted-foreground">{u.telegramUsername ? '@' + u.telegramUsername : u.id}</p></div><div className="text-right text-sm text-muted-foreground"><p>{u.addresses ?? 0} адрес.</p>{u.pro && <p className="text-on">Pro</p>}</div></div>)}</div></section>
      <section className="mt-5 rounded-3xl border bg-card p-4"><h2 className="text-xl font-bold">Тема оформления</h2><div className="mt-3 flex flex-wrap gap-2">{['off','new_year','spring_day','march_8','valentines','summer_day','april_fools','easter','halloween'].map(x => <button key={x} type="button" onClick={() => setSeason(x)} className={`rounded-full border px-3 py-2 text-sm ${theme === x ? 'bg-on text-on-foreground' : 'bg-background'}`}>{x}</button>)}</div></section>
    </>}
  </main>
}
