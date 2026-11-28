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
    <main className="min-h-screen" style={{ background: '#faf9f7' }}>

      {/* En-tête */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏡</span>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">Vide-Maison</h1>
              <p className="text-xs text-gray-400">{filtered.length} objet{filtered.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1 text-sm font-semibold text-white px-3 py-2 rounded-xl"
                style={{ background: 'linear-gradient(135deg, #c2612a, #9c3a0e)' }}
              >
                <span>+</span>
                <span>Ajouter</span>
              </Link>
            )}
            <form action={signOut}>
              <button className="text-xs text-gray-400 px-3 py-2 rounded-xl hover:bg-gray-100 transition">
                Sortir
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Filtres par origine */}
      {origines.length > 0 && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-2xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto scrollbar-none">
            <Link
              href="/catalogue"
              className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition ${
                !selectedOrigine
                  ? 'text-white shadow-sm'
                  : 'text-gray-500 bg-gray-100 hover:bg-gray-200'
              }`}
              style={!selectedOrigine ? { background: 'linear-gradient(135deg, #c2612a, #9c3a0e)' } : {}}
            >
              Tout
            </Link>
            {origines.map((origine) => (
              <Link
                key={origine}
                href={`/catalogue?origine=${encodeURIComponent(origine)}`}
                className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition ${
                  selectedOrigine === origine
                    ? 'text-white shadow-sm'
                    : 'text-gray-500 bg-gray-100 hover:bg-gray-200'
                }`}
                style={selectedOrigine === origine ? { background: 'linear-gradient(135deg, #c2612a, #9c3a0e)' } : {}}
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
