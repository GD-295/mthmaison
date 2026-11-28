export const instant = false // Page dynamique : accès aux cookies Supabase Auth

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { signOut } from '@/lib/actions'
import { redirect } from 'next/navigation'
import ItemGrid from '@/components/ItemGrid'
import Link from 'next/link'
import type { ItemWithInterests } from '@/types'

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ origine?: string }>
}) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user) redirect('/')

  const { origine: selectedOrigine } = await searchParams
  const adminSupabase = await createAdminClient()

  const { data: rawItems } = await adminSupabase
    .from('items')
    .select('*, interests(id, user_id, user_email)')
    .order('created_at', { ascending: false })

  const { data: userInterests } = await adminSupabase
    .from('interests')
    .select('item_id')
    .eq('user_id', user.id)

  const userInterestIds = new Set((userInterests || []).map((i) => i.item_id))

  const items: ItemWithInterests[] = await Promise.all(
    (rawItems || []).map(async (item) => {
      let photoUrl: string | null = null
      if (item.photo_path) {
        const { data } = await adminSupabase.storage
          .from('items-photos')
          .createSignedUrl(item.photo_path, 3600)
        photoUrl = data?.signedUrl ?? null
      }
      return {
        ...item,
        photoUrl,
        interest_count: item.interests?.length ?? 0,
        user_interested: userInterestIds.has(item.id),
        interestedUsers: (item.interests || [])
          .map((i: { user_email: string | null }) => i.user_email)
          .filter(Boolean) as string[],
      }
    })
  )

  const isAdmin = user.email === process.env.ADMIN_EMAIL
  const origines = [...new Set(items.map((i) => i.origine).filter(Boolean))] as string[]
  const filtered = selectedOrigine ? items.filter((i) => i.origine === selectedOrigine) : items

  return (
    <main className="min-h-screen" style={{ background: '#F5F4F0' }}>

      {/* En-tête */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-black/[0.06]">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[0.9375rem] font-bold text-[#1C1B18] leading-none tracking-tight">Vide-Maison</h1>
            <p className="text-xs text-[#A5A49F] mt-0.5">{filtered.length} objet{filtered.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 text-sm font-semibold text-white bg-[#1C1B18] hover:bg-[#2D2C29] px-3.5 py-2 rounded-xl transition"
              >
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Ajouter
              </Link>
            )}
            <form action={signOut}>
              <button className="text-sm text-[#6B6963] px-3 py-2 rounded-xl hover:bg-black/5 transition font-medium">
                Sortir
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Filtres par origine */}
      {origines.length > 0 && (
        <div className="bg-white border-b border-black/[0.06]">
          <div className="max-w-2xl mx-auto px-4 py-2.5 flex gap-2 overflow-x-auto scrollbar-none">
            <Link
              href="/catalogue"
              className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition ${
                !selectedOrigine
                  ? 'bg-[#1C1B18] text-white'
                  : 'text-[#6B6963] bg-[#F5F4F0] hover:bg-[#ECEAE4]'
              }`}
            >
              Tout
            </Link>
            {origines.map((origine) => (
              <Link
                key={origine}
                href={`/catalogue?origine=${encodeURIComponent(origine)}`}
                className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition ${
                  selectedOrigine === origine
                    ? 'bg-[#1C1B18] text-white'
                    : 'text-[#6B6963] bg-[#F5F4F0] hover:bg-[#ECEAE4]'
                }`}
              >
                {origine}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Objets */}
      <div className="max-w-2xl mx-auto px-4 py-5">
        <ItemGrid items={filtered} isAdmin={isAdmin} />
      </div>
    </main>
  )
}
