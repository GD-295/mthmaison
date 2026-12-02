'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// ─── Authentification ───────────────────────────────────────────────

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

// ─── Intérêts visiteurs ─────────────────────────────────────────────

export async function toggleInterest(itemId: string, currentlyInterested: boolean) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user) throw new Error('Non authentifié')

  const adminSupabase = await createAdminClient()

  if (currentlyInterested) {
    await adminSupabase
      .from('interests')
      .delete()
      .eq('item_id', itemId)
      .eq('user_id', user.id)
  } else {
    await adminSupabase.from('interests').insert({
      item_id: itemId,
      user_id: user.id,
      user_email: user.email,
    })
  }

  revalidatePath('/catalogue')
}

// ─── Gestion des objets (admin uniquement) ──────────────────────────

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user || user.email !== process.env.ADMIN_EMAIL) throw new Error('Non autorisé')
  return user
}

async function uploadPhoto(photoData: string): Promise<string> {
  const adminSupabase = await createAdminClient()
  const base64 = photoData.split(',')[1]
  const buffer = Buffer.from(base64, 'base64')
  const filename = `${crypto.randomUUID()}.jpg`
  const { data, error } = await adminSupabase.storage
    .from('items-photos')
    .upload(filename, buffer, { contentType: 'image/jpeg', upsert: false })
  if (error) throw new Error(`Upload: ${error.message}`)
  return data.path
}

export async function createItem(formData: FormData): Promise<{ error: string | null }> {
  try {
    await requireAdmin()
    const adminSupabase = await createAdminClient()

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const origine = formData.get('origine') as string
    const photoData = formData.get('photo') as string

    let photo_path: string | null = null
    if (photoData && photoData !== 'null' && photoData.startsWith('data:')) {
      photo_path = await uploadPhoto(photoData)
    }

    const { data: item, error } = await adminSupabase
      .from('items')
      .insert({ title, description: description || null, origine: origine || null, photo_path })
      .select()
      .single()

    if (error) return { error: `DB insert: ${error.message}` }

    // Insérer dans item_photos si une photo a été uploadée
    if (photo_path && item) {
      await adminSupabase.from('item_photos').insert({
        item_id: item.id,
        photo_path,
        position: 0,
        is_cover: true,
      })
    }

    revalidatePath('/catalogue')
    revalidatePath('/admin')
    return { error: null }
  } catch (e) {
    return { error: `Exception: ${e instanceof Error ? e.message : String(e)}` }
  }
}

export async function addPhotoToItem(itemId: string, photoData: string): Promise<{ error: string | null }> {
  try {
    await requireAdmin()
    const adminSupabase = await createAdminClient()

    const photo_path = await uploadPhoto(photoData)

    // Calculer la prochaine position
    const { data: existing } = await adminSupabase
      .from('item_photos')
      .select('position')
      .eq('item_id', itemId)
      .order('position', { ascending: false })
      .limit(1)

    const nextPosition = existing && existing.length > 0 ? existing[0].position + 1 : 0

    // Si c'est la première photo, elle devient la couverture
    const isFirstPhoto = nextPosition === 0
    await adminSupabase.from('item_photos').insert({
      item_id: itemId,
      photo_path,
      position: nextPosition,
      is_cover: isFirstPhoto,
    })

    // Si première photo, mettre à jour items.photo_path
    if (isFirstPhoto) {
      await adminSupabase.from('items').update({ photo_path }).eq('id', itemId)
    }

    revalidatePath('/catalogue')
    revalidatePath('/admin')
    return { error: null }
  } catch (e) {
    return { error: `Exception: ${e instanceof Error ? e.message : String(e)}` }
  }
}

export async function deleteItemPhoto(photoId: string, itemId: string): Promise<{ error: string | null }> {
  try {
    await requireAdmin()
    const adminSupabase = await createAdminClient()

    const { data: photo } = await adminSupabase
      .from('item_photos')
      .select('photo_path, is_cover, position')
      .eq('id', photoId)
      .single()

    if (!photo) return { error: 'Photo introuvable' }

    // Supprimer du storage
    await adminSupabase.storage.from('items-photos').remove([photo.photo_path])

    // Supprimer de item_photos
    await adminSupabase.from('item_photos').delete().eq('id', photoId)

    // Si c'était la couverture, promouvoir la photo suivante
    if (photo.is_cover) {
      const { data: remaining } = await adminSupabase
        .from('item_photos')
        .select('id, photo_path')
        .eq('item_id', itemId)
        .order('position', { ascending: true })
        .limit(1)

      if (remaining && remaining.length > 0) {
        await adminSupabase.from('item_photos').update({ is_cover: true }).eq('id', remaining[0].id)
        await adminSupabase.from('items').update({ photo_path: remaining[0].photo_path }).eq('id', itemId)
      } else {
        await adminSupabase.from('items').update({ photo_path: null }).eq('id', itemId)
      }
    }

    revalidatePath('/catalogue')
    revalidatePath('/admin')
    return { error: null }
  } catch (e) {
    return { error: `Exception: ${e instanceof Error ? e.message : String(e)}` }
  }
}

export async function setCoverPhoto(itemId: string, photoId: string): Promise<{ error: string | null }> {
  try {
    await requireAdmin()
    const adminSupabase = await createAdminClient()

    const { data: photo } = await adminSupabase
      .from('item_photos')
      .select('photo_path')
      .eq('id', photoId)
      .single()

    if (!photo) return { error: 'Photo introuvable' }

    // Réinitialiser is_cover pour toutes les photos de l'item
    await adminSupabase.from('item_photos').update({ is_cover: false }).eq('item_id', itemId)
    // Marquer la photo choisie comme couverture
    await adminSupabase.from('item_photos').update({ is_cover: true }).eq('id', photoId)
    // Synchroniser items.photo_path
    await adminSupabase.from('items').update({ photo_path: photo.photo_path }).eq('id', itemId)

    revalidatePath('/catalogue')
    revalidatePath('/admin')
    return { error: null }
  } catch (e) {
    return { error: `Exception: ${e instanceof Error ? e.message : String(e)}` }
  }
}

export async function movePhoto(photoId: string, itemId: string, direction: 'left' | 'right'): Promise<{ error: string | null }> {
  try {
    await requireAdmin()
    const adminSupabase = await createAdminClient()

    const { data: photos } = await adminSupabase
      .from('item_photos')
      .select('id, position')
      .eq('item_id', itemId)
      .order('position', { ascending: true })

    if (!photos) return { error: 'Photos introuvables' }

    const idx = photos.findIndex((p) => p.id === photoId)
    if (idx === -1) return { error: 'Photo introuvable' }

    const swapIdx = direction === 'left' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= photos.length) return { error: null } // déjà au bout

    const current = photos[idx]
    const neighbor = photos[swapIdx]

    // Échanger les positions
    await adminSupabase.from('item_photos').update({ position: neighbor.position }).eq('id', current.id)
    await adminSupabase.from('item_photos').update({ position: current.position }).eq('id', neighbor.id)

    revalidatePath('/catalogue')
    revalidatePath('/admin')
    return { error: null }
  } catch (e) {
    return { error: `Exception: ${e instanceof Error ? e.message : String(e)}` }
  }
}

export async function updateItemStatus(itemId: string, status: 'available' | 'chosen') {
  await requireAdmin()
  const adminSupabase = await createAdminClient()
  await adminSupabase.from('items').update({ status }).eq('id', itemId)
  revalidatePath('/catalogue')
  revalidatePath('/admin')
}

export async function deleteItem(itemId: string) {
  await requireAdmin()
  const adminSupabase = await createAdminClient()

  // Récupérer tous les chemins photos
  const { data: photos } = await adminSupabase
    .from('item_photos')
    .select('photo_path')
    .eq('item_id', itemId)

  // Supprimer les photos du storage
  if (photos && photos.length > 0) {
    await adminSupabase.storage.from('items-photos').remove(photos.map((p) => p.photo_path))
  } else {
    // Fallback: photo_path dans items
    const { data: item } = await adminSupabase.from('items').select('photo_path').eq('id', itemId).single()
    if (item?.photo_path) {
      await adminSupabase.storage.from('items-photos').remove([item.photo_path])
    }
  }

  await adminSupabase.from('items').delete().eq('id', itemId)

  revalidatePath('/catalogue')
  revalidatePath('/admin')
}
