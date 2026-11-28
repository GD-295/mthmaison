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

  // Client admin pour contourner RLS en lecture
  const adminSupabase = await createAdminClient()

  // Récupère tous les objets avec leurs intérêts associés
  const { data: rawItems } = await adminSupabase
    .from('items')
    .select('*, interests(id, user_id, user_email)')
    .order('created_at', { ascending: false })

  // Récupère les intérêts de l'utilisateur connecté
  const { data: userInterests } = await adminSupabase
    .from('interests')
    .select('item_id')
    .eq('user_id', user.id)

  const userInterestIds = new Set((userInterests || []).map((i) => i.item_id))

  // Génère des URLs signées (valables 1h) pour accéder aux photos privées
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

  // Liste des origines uniques pour le filtre
  const origines = [...new Set(items.map((i) => i.origine).filter(Boolean))] as string[]

  const filtered = selectedOrigine
    ? items.filter((i) => i.origine === selectedOrigine)
    : items

  return (
    <main className="min-h-screen bg-gray-50">
      {/* En-tête fixe */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-amber-900">🏡 Vide-Maison</h1>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                href="/admin"
                className="bg-amber-600 text-white text-sm px-3 py-1.5 rounded-full font-medium"
              >
                + Ajouter
              </Link>
            )}
            <form action={signOut}>
              <button className="text-sm text-gray-400 hover:text-gray-600">
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Filtre par origine */}
      {origines.length > 0 && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-2xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto scrollbar-none">
            <Link
              href="/catalogue"
              className={`flex-shrink-0 text-sm px-3 py-1 rounded-full border transition ${
                !selectedOrigine
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'text-gray-600 border-gray-200 hover:border-amber-400'
              }`}
            >
              Tout
            </Link>
            {origines.map((origine) => (
              <Link
                key={origine}
                href={`/catalogue?origine=${encodeURIComponent(origine)}`}
                className={`flex-shrink-0 text-sm px-3 py-1 rounded-full border transition ${
                  selectedOrigine === origine
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'text-gray-600 border-gray-200 hover:border-amber-400'
                }`}
              >
                {origine}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Liste des objets */}
      <div className="max-w-2xl mx-auto px-4 py-5">
        <p className="text-sm text-gray-400 mb-4">
          {filtered.length} objet{filtered.length !== 1 ? 's' : ''}
          {selectedOrigine ? ` · ${selectedOrigine}` : ''}
        </p>
        <ItemGrid items={filtered} isAdmin={isAdmin} />
      </div>
    </main>
  )
}
