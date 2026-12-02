'use client'

import { useState, useRef, useTransition } from 'react'
import { createItem, updateItemStatus, deleteItem, addPhotoToItem, deleteItemPhoto, setCoverPhoto, movePhoto } from '@/lib/actions'
import type { ItemWithInterests } from '@/types'

export default function AdminPanel({ items: initial }: { items: ItemWithInterests[] }) {
  const [items, setItems] = useState(initial)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoData, setPhotoData] = useState<string>('null')
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const addPhotoInputRefs = useRef<Record<string, HTMLInputElement | null>>({})
  const formRef = useRef<HTMLFormElement>(null)

  const compressImage = (file: File): Promise<string> =>
    new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new window.Image()
        img.onload = () => {
          const MAX = 1200
          let { width, height } = img
          if (width > MAX || height > MAX) {
            if (width > height) { height = Math.round((height * MAX) / width); width = MAX }
            else { width = Math.round((width * MAX) / height); height = MAX }
          }
          const canvas = document.createElement('canvas')
          canvas.width = width; canvas.height = height
          canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
          resolve(canvas.toDataURL('image/jpeg', 0.8))
        }
        img.src = e.target?.result as string
      }
      reader.readAsDataURL(file)
    })

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImage(file)
    setPhotoPreview(compressed)
    setPhotoData(compressed)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.set('photo', photoData)
    startTransition(async () => {
      const result = await createItem(fd)
      if (result.error) {
        setMessage({ text: result.error, ok: false })
      } else {
        setMessage({ text: 'Objet ajouté avec succès.', ok: true })
        setPhotoPreview(null); setPhotoData('null')
        formRef.current?.reset()
        setTimeout(() => setMessage(null), 4000)
      }
    })
  }

  const handleAddPhoto = async (itemId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImage(file)
    startTransition(async () => {
      const result = await addPhotoToItem(itemId, compressed)
      if (result.error) alert(result.error)
    })
  }

  const handleDeletePhoto = (photoId: string, itemId: string) => {
    if (!confirm('Supprimer cette photo ?')) return
    startTransition(async () => {
      const result = await deleteItemPhoto(photoId, itemId)
      if (result.error) alert(result.error)
    })
  }

  const handleSetCover = (itemId: string, photoId: string) => {
    startTransition(async () => {
      const result = await setCoverPhoto(itemId, photoId)
      if (result.error) alert(result.error)
    })
  }

  const handleMove = (photoId: string, itemId: string, direction: 'left' | 'right') => {
    startTransition(async () => {
      const result = await movePhoto(photoId, itemId, direction)
      if (result.error) alert(result.error)
    })
  }

  const handleStatusToggle = (id: string, current: 'available' | 'chosen') => {
    const next = current === 'available' ? 'chosen' : 'available'
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: next } : i)))
    startTransition(() => updateItemStatus(id, next))
  }

  const handleDelete = (id: string) => {
    if (!confirm('Supprimer définitivement cet objet ?')) return
    setItems((prev) => prev.filter((i) => i.id !== id))
    startTransition(() => deleteItem(id))
  }

  return (
    <div className="space-y-6">

      {/* Formulaire d'ajout */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Ajouter un objet</h2>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Photo</label>
            {photoPreview ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoPreview} alt="Aperçu" className="w-full rounded-lg object-cover max-h-56" />
                <button
                  type="button"
                  onClick={() => { setPhotoPreview(null); setPhotoData('null') }}
                  className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full w-7 h-7 flex items-center justify-center transition text-sm font-bold"
                >×</button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-blue-400 hover:bg-blue-50 transition"
              >
                <svg className="mx-auto mb-2 text-slate-300" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                </svg>
                <span className="text-sm text-slate-500">Prendre une photo ou choisir depuis la galerie</span>
              </button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoChange} className="hidden" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Titre <span className="text-red-400">*</span>
            </label>
            <input name="title" type="text" required placeholder="Ex : Commode en chêne"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
            <textarea name="description" rows={3} placeholder="Bon état, quelques éraflures…"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Famille d'origine</label>
            <input name="origine" type="text" placeholder="Ex : Mamie Jeanne, Grenier, Cuisine…"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
          </div>

          {message && (
            <p className={`text-sm rounded-lg px-3 py-2.5 ${message.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {message.text}
            </p>
          )}

          <button type="submit" disabled={isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg text-sm transition active:scale-[0.98] disabled:opacity-50">
            {isPending ? 'Ajout en cours…' : "Ajouter l'objet"}
          </button>
        </form>
      </div>

      {/* Liste des objets */}
      {items.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">Objets publiés — {items.length}</h2>
          </div>

          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.id}>

                {/* ── Photos ── */}
                <div style={{ margin: 10 }}>
                  {/* Photo principale pleine largeur */}
                  {item.photoUrl && (
                    <div className="relative mb-2 rounded-lg overflow-hidden border border-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.photoUrl} alt={item.title} className="w-full object-cover" style={{ maxHeight: 280 }} />
                      <span className="absolute top-2 left-2 text-[9px] font-bold text-white bg-blue-600 px-1.5 py-0.5 rounded">
                        COUVERTURE
                      </span>
                    </div>
                  )}

                  {/* Bande de toutes les photos avec contrôles */}
                  {item.photos.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
                      {item.photos.map((photo, idx) => (
                        <div
                          key={photo.id}
                          className="shrink-0 relative rounded-lg overflow-hidden border"
                          style={{
                            width: 80, height: 80,
                            borderColor: photo.is_cover ? '#3B82F6' : '#E2E8F0',
                            borderWidth: photo.is_cover ? 2 : 1,
                          }}
                        >
                          {photo.photo_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={photo.photo_url} alt={`photo ${idx + 1}`} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-slate-100" />
                          )}

                          {/* Overlay contrôles */}
                          <div className="absolute inset-0 flex flex-col justify-between p-1" style={{ background: 'rgba(0,0,0,0.35)' }}>
                            {/* Ligne haute : couverture */}
                            <div className="flex justify-center">
                              {photo.is_cover ? (
                                <span className="text-[8px] font-bold text-white bg-blue-500 px-1 rounded leading-tight">★</span>
                              ) : (
                                <button
                                  onClick={() => handleSetCover(item.id, photo.id)}
                                  disabled={isPending}
                                  className="text-[8px] font-bold text-white/70 hover:text-white bg-black/30 hover:bg-blue-500 px-1 rounded leading-tight transition"
                                  title="Définir comme couverture"
                                >★</button>
                              )}
                            </div>

                            {/* Ligne basse : déplacer + supprimer */}
                            <div className="flex items-center justify-between">
                              <div className="flex gap-0.5">
                                <button
                                  onClick={() => handleMove(photo.id, item.id, 'left')}
                                  disabled={isPending || idx === 0}
                                  className="text-white/70 hover:text-white disabled:opacity-30 transition"
                                  title="Déplacer à gauche"
                                  style={{ touchAction: 'manipulation' }}
                                >
                                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <polyline points="15 18 9 12 15 6" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleMove(photo.id, item.id, 'right')}
                                  disabled={isPending || idx === item.photos.length - 1}
                                  className="text-white/70 hover:text-white disabled:opacity-30 transition"
                                  title="Déplacer à droite"
                                  style={{ touchAction: 'manipulation' }}
                                >
                                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <polyline points="9 18 15 12 9 6" />
                                  </svg>
                                </button>
                              </div>
                              <button
                                onClick={() => handleDeletePhoto(photo.id, item.id)}
                                disabled={isPending}
                                className="text-white/60 hover:text-red-400 transition"
                                title="Supprimer la photo"
                                style={{ touchAction: 'manipulation' }}
                              >
                                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Bouton ajouter une photo */}
                      <button
                        type="button"
                        onClick={() => addPhotoInputRefs.current[item.id]?.click()}
                        disabled={isPending}
                        className="shrink-0 w-20 h-20 rounded-lg border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50 flex flex-col items-center justify-center transition text-slate-400 hover:text-blue-500"
                        title="Ajouter une photo"
                      >
                        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        <span className="text-[9px] mt-0.5 font-medium">Photo</span>
                      </button>
                      <input
                        ref={(el) => { addPhotoInputRefs.current[item.id] = el }}
                        type="file" accept="image/*" capture="environment" className="hidden"
                        onChange={(e) => handleAddPhoto(item.id, e)}
                      />
                    </div>
                  )}

                  {/* Si aucune photo : grand bouton visible */}
                  {item.photos.length === 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => addPhotoInputRefs.current[item.id]?.click()}
                        disabled={isPending}
                        className="w-full border-2 border-dashed border-slate-200 rounded-lg p-5 text-center hover:border-blue-400 hover:bg-blue-50 transition"
                      >
                        <svg className="mx-auto mb-1.5 text-slate-300" width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                        </svg>
                        <span className="text-sm text-slate-500 font-medium">+ Ajouter une photo</span>
                      </button>
                      <input
                        ref={(el) => { addPhotoInputRefs.current[item.id] = el }}
                        type="file" accept="image/*" capture="environment" className="hidden"
                        onChange={(e) => handleAddPhoto(item.id, e)}
                      />
                    </>
                  )}
                </div>

                {/* ── Infos + actions ── */}
                <div className="px-3 pb-3">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm font-semibold text-slate-800 leading-tight">{item.title}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleStatusToggle(item.id, item.status)}
                        disabled={isPending}
                        className={`text-xs font-semibold px-2 py-1 rounded-full border transition ${
                          item.status === 'available'
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                            : 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {item.status === 'available' ? 'Dispo' : 'Choisi'}
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={isPending}
                        className="text-slate-300 hover:text-red-500 transition p-1 rounded"
                        title="Supprimer"
                      >
                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M9 6V4h6v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  {item.origine && <p className="text-xs text-blue-600 mb-1">{item.origine}</p>}
                  {item.interest_count > 0 ? (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-0.5">
                        {item.interest_count} intéressé{item.interest_count > 1 ? 's' : ''}
                      </p>
                      <div className="space-y-0.5">
                        {item.interestedUsers.map((email, i) => (
                          <p key={i} className="text-xs text-slate-500 truncate">• {email}</p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-300">Aucun intérêt</p>
                  )}
                </div>

              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
