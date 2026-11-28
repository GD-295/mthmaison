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
    <main className="min-h-screen bg-slate-100">

      {/* En-tête */}
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-slate-800 leading-none">Vide-Maison</h1>
            <p className="text-xs text-slate-400 mt-0.5">{filtered.length} objet{filtered.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition"
              >
                <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Ajouter
              </Link>
            )}
            <form action={signOut}>
              <button className="text-sm text-slate-500 hover:text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition font-medium">
                Sortir
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Filtres par origine */}
      {origines.length > 0 && (
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-2xl mx-auto px-5 py-2 flex gap-1.5 overflow-x-auto scrollbar-none">
            <Link
              href="/catalogue"
              className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full transition ${
                !selectedOrigine
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 bg-slate-100 hover:bg-slate-200'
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
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-500 bg-slate-100 hover:bg-slate-200'
                }`}
              >
                {origine}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Grille 3 colonnes, padding 20px */}
      <div className="max-w-2xl mx-auto" style={{ padding: '12px 20px 32px' }}>
        <ItemGrid items={filtered} isAdmin={isAdmin} />
      </div>

      {/* Tableau récapitulatif admin — tous les objets × intéressés */}
      {isAdmin && (
        <div className="max-w-2xl mx-auto px-5 pb-10">
          <h2 className="text-sm font-bold text-slate-700 mb-3">
            Récapitulatif des intérêts
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* En-tête */}
            <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <span>Objet</span>
              <span>Intéressés</span>
            </div>

            {items.length === 0 && (
              <p className="px-4 py-6 text-sm text-slate-400 text-center">Aucun objet.</p>
            )}

            {items.map((item) => (
              <div key={item.id} className="border-b border-slate-100 last:border-0 px-4 py-3">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{item.title}</p>
                    {item.origine && (
                      <p className="text-xs text-blue-600">{item.origine}</p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      item.interest_count > 0
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {item.interest_count} intéressé{item.interest_count > 1 ? 's' : ''}
                  </span>
                </div>

                {item.interestedUsers.length > 0 ? (
                  <ul className="mt-1.5 space-y-0.5 pl-1">
                    {item.interestedUsers.map((email, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-center gap-1.5">
                        <span className="text-blue-400">•</span>
                        {email}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 italic mt-1">Aucune personne intéressée.</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
