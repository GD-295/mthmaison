export const instant = false // Page dynamique : accès aux cookies Supabase Auth

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { signOut } from '@/lib/actions'
import { redirect } from 'next/navigation'
import AdminPanel from '@/components/AdminPanel'
import Link from 'next/link'
import type { Item } from '@/types'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user

  if (!user) redirect('/')
  if (user.email !== process.env.ADMIN_EMAIL) redirect('/catalogue')

  const adminSupabase = await createAdminClient()
  const { data: items } = await adminSupabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen" style={{ background: '#F5F4F0' }}>
      <header className="bg-white/90 backdrop-blur-md border-b border-black/[0.06] sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link
            href="/catalogue"
            className="flex items-center gap-1.5 text-sm font-medium text-[#6B6963] hover:text-[#1C1B18] transition"
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Catalogue
          </Link>
          <h1 className="text-[0.9375rem] font-bold text-[#1C1B18]">Espace admin</h1>
          <form action={signOut}>
            <button className="text-sm text-[#6B6963] hover:text-[#1C1B18] font-medium transition">Sortir</button>
          </form>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <AdminPanel items={(items || []) as Item[]} />
      </div>
    </main>
  )
}
