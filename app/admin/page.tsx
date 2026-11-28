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
    <main className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/catalogue" className="text-amber-700 font-medium text-sm">
            ← Catalogue
          </Link>
          <h1 className="text-xl font-bold text-amber-900">Espace admin</h1>
          <form action={signOut}>
            <button className="text-sm text-gray-400">Déco</button>
          </form>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <AdminPanel items={(items || []) as Item[]} />
      </div>
    </main>
  )
}
