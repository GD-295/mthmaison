export const instant = false

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { signOut } from '@/lib/actions'
import { redirect } from 'next/navigation'
import AdminPanel from '@/components/AdminPanel'
import Link from 'next/link'
import type { ItemWithInterests } from '@/types'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user

  if (!user) redirect('/')
  if (user.email !== process.env.ADMIN_EMAIL) redirect('/catalogue')

  const adminSupabase = await createAdminClient()
  const { data: rawItems } = await adminSupabase
    .from('items')
    .select('*, interests(id, user_id, user_email)')
    .order('created_at', { ascending: false })

  const items: ItemWithInterests[] = await Promise.all(
    (rawItems || []).map(async (item) => {
      let photoUrl: string | null = null
      if (item.photo_path) {
        const { data } = await adminSupabase.storage
          .from('items-photos')
          .createSignedUrl(item.photo_path, 3600)
        photoUrl = data?.signedUrl ?? null
      }
      const interests = item.interests || []
      return {
        ...item,
        photoUrl,
        interest_count: interests.length,
        user_interested: false,
        interestedUsers: interests
          .map((i: { user_email: string | null }) => i.user_email)
          .filter(Boolean) as string[],
      }
    })
  )

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center justify-between gap-3">
          <Link
            href="/catalogue"
            className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition"
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Catalogue
          </Link>
          <h1 className="text-base font-bold text-slate-800">Espace admin</h1>
          <form action={signOut}>
            <button className="text-sm text-slate-500 hover:text-slate-700 font-medium transition">Sortir</button>
          </form>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-5 py-6">
        <AdminPanel items={items} />
      </div>
    </main>
  )
}
