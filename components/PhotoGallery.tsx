'use client'

import { useEffect, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import type { ItemPhoto } from '@/types'

interface Props {
  photos: ItemPhoto[]
  title: string
  initialIndex?: number
  onClose: () => void
}

export default function PhotoGallery({ photos, title, initialIndex = 0, onClose }: Props) {
  const [current, setCurrent] = useState(initialIndex)

  const prev = useCallback(() => setCurrent((i) => (i > 0 ? i - 1 : photos.length - 1)), [photos.length])
  const next = useCallback(() => setCurrent((i) => (i < photos.length - 1 ? i + 1 : 0)), [photos.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, prev, next])

  // Bloquer le scroll de la page
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const photo = photos[current]
  if (!photo) return null

  return createPortal(
    <div
      style={{
        position: 'fixed',
        top: 0, right: 0, bottom: 0, left: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(0,0,0,0.95)',
      }}
      onClick={onClose}
    >
      {/* Barre haute */}
      <div
        className="flex items-center justify-between px-4 py-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm font-semibold text-white truncate max-w-[70%]">{title}</p>
        <div className="flex items-center gap-3">
          <span className="text-sm text-white/50">{current + 1} / {photos.length}</span>
          {/* Ouvrir en plein écran */}
          {photo.photo_url && (
            <a
              href={photo.photo_url}
              target="_blank"
              rel="noreferrer"
              className="text-white/60 hover:text-white transition"
              title="Ouvrir en plein écran"
            >
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
              </svg>
            </a>
          )}
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition"
            aria-label="Fermer"
          >
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Photo principale */}
      <div
        className="flex-1 flex items-center justify-center relative px-10 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {photos.length > 1 && (
          <button
            onClick={prev}
            className="absolute left-1 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition p-2 rounded-full hover:bg-white/10"
            aria-label="Photo précédente"
          >
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        {photo.photo_url ? (
          <img
            key={photo.id}
            src={photo.photo_url}
            alt={`${title} — photo ${current + 1}`}
            className="max-w-full max-h-full object-contain rounded"
            style={{ maxHeight: 'calc(100vh - 180px)' }}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-white/30">
            <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
            </svg>
            <span className="text-sm">Photo indisponible</span>
          </div>
        )}

        {photos.length > 1 && (
          <button
            onClick={next}
            className="absolute right-1 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition p-2 rounded-full hover:bg-white/10"
            aria-label="Photo suivante"
          >
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>

      {/* Bande de miniatures */}
      {photos.length > 1 && (
        <div
          className="shrink-0 flex gap-2 px-4 py-3 overflow-x-auto"
          onClick={(e) => e.stopPropagation()}
          style={{ scrollbarWidth: 'none' }}
        >
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setCurrent(i)}
              className="shrink-0 rounded overflow-hidden transition"
              style={{
                width: 56, height: 56,
                outline: i === current ? '2px solid #60A5FA' : '2px solid transparent',
                outlineOffset: 2,
                opacity: i === current ? 1 : 0.5,
              }}
              aria-label={`Photo ${i + 1}`}
            >
              {p.photo_url ? (
                <img src={p.photo_url} alt={`miniature ${i + 1}`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-white/10" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  )
}
