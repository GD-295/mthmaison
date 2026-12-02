export const instant = false

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { signOut } from '@/lib/actions'
import { redirect } from 'next/navigation'
import ItemGrid from '@/components/ItemGrid'
import Link from 'next/link'
import type { ItemWithInterests, ItemPhoto } from '@/types'

export default async function CataloguePage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user) redirect('/')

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

  // Récupérer toutes les photos de tous les objets en une seule requête
  const itemIds = (rawItems || []).map((i) => i.id)
  const { data: allPhotos } = itemIds.length > 0
    ? await adminSupabase
        .from('item_photos')
        .select('id, item_id, photo_path, position, is_cover')
        .in('item_id', itemIds)
        .order('position', { ascending: true })
    : { data: [] }

  // Générer les URLs signées pour toutes les photos en batch
  // Inclut les chemins de item_photos + items.photo_path (fallback si migration pas encore faite)
  const photoPaths = (allPhotos || []).map((p) => p.photo_path).filter((p): p is string => !!p)
  const coverPaths = (rawItems || []).map((i) => i.photo_path).filter((p): p is string => !!p)
  const allPaths = [...new Set([...photoPaths, ...coverPaths])]
  const signedMap = new Map<string, string>()
  if (allPaths.length > 0) {
    const { data: signedUrls } = await adminSupabase.storage
      .from('items-photos')
      .createSignedUrls(allPaths, 3600)
    ;(signedUrls || []).forEach((s) => {
      if (s.signedUrl && s.path) signedMap.set(s.path, s.signedUrl)
    })
  }

  // Grouper les photos par item_id
  const photosByItem = new Map<string, ItemPhoto[]>()
  ;(allPhotos || []).forEach((p) => {
    const list = photosByItem.get(p.item_id) || []
    list.push({ ...p, photo_url: signedMap.get(p.photo_path) ?? null })
    photosByItem.set(p.item_id, list)
  })

  const items: ItemWithInterests[] = (rawItems || []).map((item) => {
    const photos = photosByItem.get(item.id) || []
    const cover = photos.find((p) => p.is_cover) ?? photos[0] ?? null

    // Fallback: photo_path dans items si pas encore migré
    let photoUrl: string | null = cover?.photo_url ?? null
    if (!photoUrl && item.photo_path) {
      photoUrl = signedMap.get(item.photo_path) ?? null
    }

    return {
      ...item,
      photoUrl,
      photos,
      interest_count: item.interests?.length ?? 0,
      user_interested: userInterestIds.has(item.id),
      interestedUsers: (item.interests || [])
        .map((i: { user_email: string | null }) => i.user_email)
        .filter(Boolean) as string[],
    }
  })

  const isAdmin = user.email === process.env.ADMIN_EMAIL

  return (
    <main className="min-h-screen bg-slate-100">

      {/* En-tête */}
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-slate-800 leading-none">Vide-Maison</h1>
            <p className="text-xs text-slate-400 mt-0.5">{items.length} objet{items.length !== 1 ? 's' : ''}</p>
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

      {/* Grille 3 colonnes */}
      <div className="max-w-2xl mx-auto" style={{ padding: '12px 20px 32px' }}>
        <ItemGrid items={items} isAdmin={isAdmin} />
      </div>

      {/* Tableau récapitulatif admin */}
      {isAdmin && (
        <div className="max-w-2xl mx-auto px-5 pb-10">
          <h2 className="text-sm font-bold text-slate-700 mb-3">
            Récapitulatif des intérêts
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2.5 w-14">
                    Photo
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2.5">
                    Titre
                  </th>
                  <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2.5 w-20">
                    Nb
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2.5">
                    Personnes intéressées
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-sm text-slate-400 text-center">
                      Aucun objet.
                    </td>
                  </tr>
                )}
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 last:border-0 align-top">
                    <td className="p-0" style={{ width: 72 }}>
                      {item.photoUrl ? (
                        <img
                          src={item.photoUrl}
                          alt={item.title}
                          className="object-cover"
                          style={{ width: 72, height: '100%', minHeight: 72, display: 'block' }}
                        />
                      ) : (
                        <div className="bg-slate-100 flex items-center justify-center" style={{ width: 72, minHeight: 72, height: '100%' }}>
                          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#CBD5E1" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
                          </svg>
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-800 leading-snug">{item.title}</p>
                      {item.origine && <p className="text-xs text-blue-500 mt-0.5">{item.origine}</p>}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full ${item.interest_count > 0 ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                        {item.interest_count}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      {item.interestedUsers.length > 0 ? (
                        <ul className="space-y-0.5">
                          {item.interestedUsers.map((email, i) => (
                            <li key={i} className="text-xs text-slate-600 flex items-center gap-1">
                              <span className="text-blue-400 shrink-0">•</span>{email}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-xs text-slate-400 italic">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  )
}
