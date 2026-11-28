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

  // Utilise le client admin pour contourner les RLS (comme pour les items)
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

export async function createItem(formData: FormData): Promise<{ error: string | null }> {
  try {
    const supabase = await createClient()
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user

    if (!user) return { error: `Non authentifié (session nulle)` }
    if (user.email !== process.env.ADMIN_EMAIL) {
      return { error: `Non autorisé — email: ${user.email}, admin attendu: ${process.env.ADMIN_EMAIL}` }
    }

    const adminSupabase = await createAdminClient()
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const origine = formData.get('origine') as string
    const photoData = formData.get('photo') as string

    let photo_path: string | null = null

    if (photoData && photoData !== 'null' && photoData.startsWith('data:')) {
      const base64 = photoData.split(',')[1]
      const buffer = Buffer.from(base64, 'base64')
      const filename = `${crypto.randomUUID()}.jpg`

      const { data: uploadData, error: uploadError } = await adminSupabase.storage
        .from('items-photos')
        .upload(filename, buffer, { contentType: 'image/jpeg', upsert: false })

      if (uploadError) return { error: `Upload photo: ${uploadError.message}` }
      if (uploadData) photo_path = uploadData.path
    }

    const { error } = await adminSupabase.from('items').insert({
      title,
      description: description || null,
      origine: origine || null,
      photo_path,
    })

    if (error) return { error: `DB insert: ${error.message}` }

    revalidatePath('/catalogue')
    revalidatePath('/admin')
    return { error: null }
  } catch (e) {
    return { error: `Exception: ${e instanceof Error ? e.message : String(e)}` }
  }
}

export async function updateItemStatus(itemId: string, status: 'available' | 'chosen') {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user || user.email !== process.env.ADMIN_EMAIL) throw new Error('Non autorisé')

  const adminSupabase = await createAdminClient()
  await adminSupabase.from('items').update({ status }).eq('id', itemId)

  revalidatePath('/catalogue')
  revalidatePath('/admin')
}

export async function deleteItem(itemId: string) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user
  if (!user || user.email !== process.env.ADMIN_EMAIL) throw new Error('Non autorisé')

  const adminSupabase = await createAdminClient()

  const { data: item } = await adminSupabase
    .from('items')
    .select('photo_path')
    .eq('id', itemId)
    .single()

  if (item?.photo_path) {
    await adminSupabase.storage.from('items-photos').remove([item.photo_path])
  }

  await adminSupabase.from('items').delete().eq('id', itemId)

  revalidatePath('/catalogue')
  revalidatePath('/admin')
}
