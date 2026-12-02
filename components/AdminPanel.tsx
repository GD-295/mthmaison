'use client'

import { useState, useRef, useTransition } from 'react'
import {
  createItem, updateItemStatus, deleteItem,
  addPhotoToItem, deleteItemPhoto, setCoverPhoto, reorderPhotos,
} from '@/lib/actions'
import type { ItemWithInterests, ItemPhoto } from '@/types'

export default function AdminPanel({ items: initial }: { items: ItemWithInterests[] }) {
  const [items, setItems] = useState(initial)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoData, setPhotoData] = useState<string>('null')
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const addPhotoInputRefs = useRef<Record<string, HTMLInputElement | null>>({})
  const formRef = useRef<HTMLFormElement>(null)

  // ── Sélection de photo ─────────────────────────────────────────────
  const [selectedPhoto, setSelectedPhoto] = useState<{ itemId: string; photoId: string } | null>(null)

  // ── Drag-and-drop ──────────────────────────────────────────────────
  const [dragState, setDragState] = useState<{ itemId: string; fromIdx: number } | null>(null)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)

  // ── Compression image ──────────────────────────────────────────────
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

  // ── Création d'objet ───────────────────────────────────────────────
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

  // ── Ajout de photo ─────────────────────────────────────────────────
  const handleAddPhoto = async (itemId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImage(file)
    startTransition(async () => {
      const result = await addPhotoToItem(itemId, compressed)
      if (result.error) alert(result.error)
    })
  }

  // ── Suppression de photo (avec mise à jour optimiste) ───────────────
  const handleDeletePhoto = (photoId: string, itemId: string) => {
    if (!confirm('Supprimer cette photo ?')) return
    setSelectedPhoto(null)
    setItems(prev => prev.map(item => {
      if (item.id !== itemId) return item
      const photos = item.photos.filter(p => p.id !== photoId)
      // Si la photo supprimée était la couverture, promouvoir la première restante
      const wascover = item.photos.find(p => p.id === photoId)?.is_cover
      if (wascover && photos.length > 0) photos[0] = { ...photos[0], is_cover: true }
      const cover = photos.find(p => p.is_cover) ?? photos[0] ?? null
      return { ...item, photos, photoUrl: cover?.photo_url ?? null }
    }))
    startTransition(async () => {
      const result = await deleteItemPhoto(photoId, itemId)
      if (result.error) alert(result.error)
    })
  }

  // ── Définir couverture (avec mise à jour optimiste) ─────────────────
  const handleSetCover = (itemId: string, photoId: string) => {
    setItems(prev => prev.map(item => {
      if (item.id !== itemId) return item
      const photos = item.photos.map(p => ({ ...p, is_cover: p.id === photoId }))
      const cover = photos.find(p => p.id === photoId)
      return { ...item, photos, photoUrl: cover?.photo_url ?? item.photoUrl }
    }))
    startTransition(async () => {
      const result = await setCoverPhoto(itemId, photoId)
      if (result.error) alert(result.error)
    })
  }

  // ── Déplacer photo gauche/droite (avec mise à jour optimiste) ────────
  const handleMove = (photoId: string, itemId: string, direction: 'left' | 'right') => {
    setItems(prev => prev.map(item => {
      if (item.id !== itemId) return item
      const photos = [...item.photos]
      const idx = photos.findIndex(p => p.id === photoId)
      const swapIdx = direction === 'left' ? idx - 1 : idx + 1
      if (swapIdx < 0 || swapIdx >= photos.length) return item
      ;[photos[idx], photos[swapIdx]] = [photos[swapIdx], photos[idx]]
      return { ...item, photos }
    }))
    startTransition(async () => {
      const item = items.find(i => i.id === itemId)!
      const photos = [...item.photos]
      const idx = photos.findIndex(p => p.id === photoId)
      const swapIdx = direction === 'left' ? idx - 1 : idx + 1
      if (swapIdx < 0 || swapIdx >= photos.length) return
      ;[photos[idx], photos[swapIdx]] = [photos[swapIdx], photos[idx]]
      await reorderPhotos(itemId, photos.map(p => p.id))
    })
  }

  // ── Drag-and-drop : finaliser le dépôt ─────────────────────────────
  const handleDrop = (toIdx: number, item: ItemWithInterests) => {
    if (dragState === null || dragState.itemId !== item.id || dragState.fromIdx === toIdx) {
      setDragState(null); setDragOverIdx(null); return
    }
    const photos = [...item.photos]
    const [moved] = photos.splice(dragState.fromIdx, 1)
    photos.splice(toIdx, 0, moved)
    const newIds = photos.map(p => p.id)
    setItems(prev => prev.map(i => i.id !== item.id ? i : { ...i, photos }))
    setDragState(null); setDragOverIdx(null)
    setSelectedPhoto(null)
    startTransition(async () => {
      await reorderPhotos(item.id, newIds)
    })
  }

  // ── Statut et suppression d'objet ───────────────────────────────────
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

  // ── Style bouton action barre ───────────────────────────────────────
  const actionBtn = (variant: 'default' | 'danger' | 'primary' | 'disabled'): React.CSSProperties => ({
    flex: 1, minWidth: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
    height: 36, borderRadius: 8, border: 'none', cursor: variant === 'disabled' ? 'not-allowed' : 'pointer',
    fontSize: 11, fontWeight: 600,
    background: variant === 'danger' ? '#FEF2F2' : variant === 'primary' ? '#EFF6FF' : '#F8FAFC',
    color: variant === 'danger' ? '#DC2626' : variant === 'primary' ? '#2563EB' : '#475569',
    opacity: variant === 'disabled' ? 0.4 : 1,
    transition: 'opacity 150ms',
  })

  // ── Rendu ──────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* ── Formulaire d'ajout ── */}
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

      {/* ── Liste des objets ── */}
      {items.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">Objets publiés — {items.length}</h2>
          </div>

          <div className="divide-y divide-slate-100">
            {items.map((item) => {
              const sel = selectedPhoto?.itemId === item.id
                ? item.photos.find(p => p.id === selectedPhoto.photoId) ?? null
                : null
              const selIdx = sel ? item.photos.findIndex(p => p.id === sel.id) : -1

              return (
                <div key={item.id}>

                  {/* ── Photo couverture pleine largeur ── */}
                  {item.photoUrl && (
                    <div style={{ margin: '10px 10px 0' }} className="relative rounded-lg overflow-hidden border border-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.photoUrl} alt={item.title} className="w-full object-cover" style={{ maxHeight: 280 }} />
                      <span className="absolute top-2 left-2 text-[9px] font-bold text-white bg-blue-600 px-1.5 py-0.5 rounded">
                        COUVERTURE
                      </span>
                    </div>
                  )}

                  {/* ── Ruban de photos ── */}
                  <div style={{ margin: 10 }}>
                    {item.photos.length > 0 && (
                      <>
                        <div
                          style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}
                          onDragLeave={() => { if (dragState?.itemId === item.id) setDragOverIdx(null) }}
                        >
                          {item.photos.map((photo: ItemPhoto, idx: number) => {
                            const isSelected = sel?.id === photo.id
                            const isDragging = dragState?.itemId === item.id && dragState.fromIdx === idx
                            const isDragOver = dragState?.itemId === item.id && dragOverIdx === idx && dragState.fromIdx !== idx

                            return (
                              <div
                                key={photo.id}
                                draggable
                                onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; setDragState({ itemId: item.id, fromIdx: idx }) }}
                                onDragOver={e => { e.preventDefault(); if (dragState?.itemId === item.id) setDragOverIdx(idx) }}
                                onDrop={e => { e.preventDefault(); handleDrop(idx, item) }}
                                onDragEnd={() => { setDragState(null); setDragOverIdx(null) }}
                                onClick={() => setSelectedPhoto(
                                  isSelected ? null : { itemId: item.id, photoId: photo.id }
                                )}
                                style={{
                                  width: 88, height: 88, flexShrink: 0,
                                  borderRadius: 10,
                                  border: isSelected
                                    ? '2.5px solid #3B82F6'
                                    : isDragOver ? '2px dashed #93C5FD' : '1.5px solid #E2E8F0',
                                  opacity: isDragging ? 0.35 : 1,
                                  cursor: 'grab',
                                  position: 'relative', overflow: 'hidden',
                                  transform: isSelected ? 'scale(1.05)' : 'none',
                                  transition: 'transform 150ms, border 150ms, opacity 150ms',
                                  boxShadow: isSelected ? '0 0 0 3px rgba(59,130,246,0.18)' : isDragOver ? '0 0 0 2px rgba(147,197,253,0.4)' : 'none',
                                  background: '#F1F5F9',
                                  userSelect: 'none',
                                }}
                              >
                                {photo.photo_url && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={photo.photo_url} alt={`photo ${idx + 1}`}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none', display: 'block' }}
                                  />
                                )}

                                {/* Badge couverture */}
                                {photo.is_cover && (
                                  <span style={{
                                    position: 'absolute', top: 4, right: 4,
                                    fontSize: 9, background: '#3B82F6', color: 'white',
                                    borderRadius: 4, padding: '1px 4px', fontWeight: 700, lineHeight: 1.5,
                                  }}>★</span>
                                )}

                                {/* Poignée de déplacement */}
                                <div style={{ position: 'absolute', top: 4, left: 4, color: 'rgba(255,255,255,0.75)', pointerEvents: 'none' }}>
                                  <svg width="10" height="10" fill="currentColor" viewBox="0 0 20 20">
                                    <circle cx="6" cy="4" r="1.5" /><circle cx="14" cy="4" r="1.5" />
                                    <circle cx="6" cy="10" r="1.5" /><circle cx="14" cy="10" r="1.5" />
                                    <circle cx="6" cy="16" r="1.5" /><circle cx="14" cy="16" r="1.5" />
                                  </svg>
                                </div>

                                {/* Numéro d'ordre */}
                                <div style={{
                                  position: 'absolute', bottom: 4, left: 5,
                                  fontSize: 9, color: 'rgba(255,255,255,0.7)', fontWeight: 700, lineHeight: 1,
                                  pointerEvents: 'none',
                                }}>{idx + 1}</div>

                                {/* Coche sélection */}
                                {isSelected && (
                                  <div style={{
                                    position: 'absolute', bottom: 4, right: 4,
                                    background: '#3B82F6', borderRadius: '50%',
                                    width: 16, height: 16,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  }}>
                                    <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="3">
                                      <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                            )
                          })}

                          {/* Bouton ajouter une photo */}
                          <button
                            type="button"
                            onClick={() => addPhotoInputRefs.current[item.id]?.click()}
                            disabled={isPending}
                            style={{
                              flexShrink: 0, width: 88, height: 88, borderRadius: 10,
                              border: '2px dashed #CBD5E1', background: 'transparent',
                              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                              cursor: 'pointer', color: '#94A3B8', gap: 2,
                            }}
                          >
                            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            <span style={{ fontSize: 9, fontWeight: 600 }}>Ajouter</span>
                          </button>
                          <input
                            ref={(el) => { addPhotoInputRefs.current[item.id] = el }}
                            type="file" accept="image/*" capture="environment" className="hidden"
                            onChange={(e) => handleAddPhoto(item.id, e)}
                          />
                        </div>

                        {/* ── Barre d'actions pour la photo sélectionnée ── */}
                        {sel && (
                          <div style={{ display: 'flex', gap: 5, marginTop: 8 }}>
                            <button
                              onClick={() => handleMove(sel.id, item.id, 'left')}
                              disabled={isPending || selIdx <= 0}
                              style={actionBtn(isPending || selIdx <= 0 ? 'disabled' : 'default')}
                            >
                              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6" /></svg>
                              Reculer
                            </button>
                            <button
                              onClick={() => handleMove(sel.id, item.id, 'right')}
                              disabled={isPending || selIdx >= item.photos.length - 1}
                              style={actionBtn(isPending || selIdx >= item.photos.length - 1 ? 'disabled' : 'default')}
                            >
                              Avancer
                              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                            </button>
                            {!sel.is_cover && (
                              <button
                                onClick={() => handleSetCover(item.id, sel.id)}
                                disabled={isPending}
                                style={actionBtn(isPending ? 'disabled' : 'primary')}
                              >
                                ★ Couv.
                              </button>
                            )}
                            <button
                              onClick={() => handleDeletePhoto(sel.id, item.id)}
                              disabled={isPending}
                              style={actionBtn(isPending ? 'disabled' : 'danger')}
                            >
                              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
                              </svg>
                              Suppr.
                            </button>
                          </div>
                        )}
                      </>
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

                  {/* ── Infos + actions objet ── */}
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
                          title="Supprimer l'objet"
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
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
