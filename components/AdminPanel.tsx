'use client'

import { useState, useRef, useTransition } from 'react'
import { createItem, updateItemStatus, deleteItem } from '@/lib/actions'
import type { Item } from '@/types'

export default function AdminPanel({ items: initial }: { items: Item[] }) {
  const [items, setItems] = useState(initial)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoData, setPhotoData] = useState<string>('null')
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  // Compression côté navigateur via l'API Canvas (réduit la taille avant envoi)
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
          canvas.width = width
          canvas.height = height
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
        setMessage({ text: `❌ ${result.error}`, ok: false })
      } else {
        setMessage({ text: '✅ Objet ajouté !', ok: true })
        setPhotoPreview(null)
        setPhotoData('null')
        formRef.current?.reset()
        setTimeout(() => setMessage(null), 3000)
      }
    })
  }

  const handleStatusToggle = (id: string, current: 'available' | 'chosen') => {
    const next = current === 'available' ? 'chosen' : 'available'
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: next } : i)))
    startTransition(() => updateItemStatus(id, next))
  }

  const handleDelete = (id: string) => {
    if (!confirm('Supprimer cet objet ?')) return
    setItems((prev) => prev.filter((i) => i.id !== id))
    startTransition(() => deleteItem(id))
  }

  return (
    <div className="space-y-6">
      {/* Formulaire d'ajout */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Ajouter un objet</h2>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          {/* Photo avec capture caméra */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">Photo</label>
            {photoPreview ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoPreview} alt="Aperçu" className="w-full rounded-xl object-cover max-h-64" />
                <button
                  type="button"
                  onClick={() => { setPhotoPreview(null); setPhotoData('null') }}
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-7 h-7 text-sm font-bold flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-gray-400 hover:bg-gray-50 transition"
              >
                <svg className="mx-auto mb-2 text-gray-300" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm text-gray-500">
                  Prendre une photo ou choisir depuis la galerie
                </span>
              </button>
            )}
            {/* accept="image/*" capture="environment" = ouvre directement la caméra arrière sur mobile */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 tracking-wider uppercase mb-1.5">Titre *</label>
            <input
              name="title"
              type="text"
              required
              placeholder="Ex : Commode en chêne"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 tracking-wider uppercase mb-1.5">Description</label>
            <textarea
              name="description"
              rows={3}
              placeholder="Bon état, quelques éraflures…"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 tracking-wider uppercase mb-1.5">
              Famille d'origine
            </label>
            <input
              name="origine"
              type="text"
              placeholder="Ex : Mamie Jeanne, Grenier, Cuisine…"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition"
            />
          </div>

          {message && (
            <p className={`text-sm rounded-lg px-3 py-2 ${message.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-[#1C1B18] hover:bg-[#2D2C29] text-white font-semibold py-3.5 rounded-xl text-sm transition active:scale-[0.98] disabled:opacity-50"
          >
            {isPending ? 'Ajout en cours…' : "Ajouter l'objet"}
          </button>
        </form>
      </div>

      {/* Liste des objets existants */}
      {items.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-gray-700 mb-3">
            Objets publiés ({items.length})
          </h2>
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3 flex items-center gap-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate text-sm">{item.title}</p>
                  {item.origine && (
                    <p className="text-xs text-amber-700 truncate">{item.origine}</p>
                  )}
                </div>
                <button
                  onClick={() => handleStatusToggle(item.id, item.status)}
                  disabled={isPending}
                  className={`flex-shrink-0 text-xs px-2 py-1 rounded-full font-medium transition ${
                    item.status === 'available'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  {item.status === 'available' ? 'Dispo' : 'Choisi'}
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={isPending}
                  className="flex-shrink-0 text-red-300 hover:text-red-500 transition text-lg"
                  title="Supprimer"
                >
                  🗑
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
