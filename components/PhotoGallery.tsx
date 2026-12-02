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

  const prev = useCallback(() => setCurrent(c => Math.max(0, c - 1)), [])
  const next = useCallback(() => setCurrent(c => Math.min(photos.length - 1, c + 1)), [photos.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, prev, next])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const photo = photos[current]
  if (!photo) return null

  // Chaque photo occupe 1/3 du conteneur.
  // translateX (% du strip) pour centrer la photo courante : (1 - current) * (100 / N)
  const N = photos.length
  const stripTranslateX = `${(1 - current) * (100 / N)}%`

  const iconBtn: React.CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 36, height: 36, borderRadius: 8,
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: 'white', cursor: 'pointer',
    flexShrink: 0,
  }

  return createPortal(
    <div
      style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, left: 0,
        zIndex: 9999, background: 'rgba(0,0,0,0.92)',
        display: 'flex', flexDirection: 'column',
      }}
      onClick={onClose}
    >
      {/* ── Barre haute ── */}
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', flexShrink: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ minWidth: 0, marginRight: 12 }}>
          <p style={{ color: 'white', fontWeight: 600, fontSize: 14, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {title}
          </p>
          {N > 1 && (
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, margin: '2px 0 0' }}>
              {current + 1} / {N}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {photo.photo_url && (
            <a
              href={photo.photo_url}
              target="_blank"
              rel="noreferrer"
              style={{ ...iconBtn, textDecoration: 'none' }}
              title="Ouvrir en plein écran"
              onClick={e => e.stopPropagation()}
            >
              <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
              </svg>
            </a>
          )}
          <button onClick={onClose} style={{ ...iconBtn, border: 'none' }} aria-label="Fermer">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Carrousel 3 photos ── */}
      <div
        style={{ flex: 1, overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', minHeight: 0 }}
        onClick={e => e.stopPropagation()}
      >
        {/* Strip : toutes les photos en ligne, chacune = 1/3 du conteneur */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            width: `${N * 33.333}%`,
            transform: `translateX(${stripTranslateX})`,
            transition: 'transform 320ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {photos.map((p, idx) => {
            const dist = Math.abs(idx - current)
            const isCenter = dist === 0
            const isAdjacent = dist === 1
            return (
              <div
                key={p.id}
                style={{
                  width: `${100 / N}%`,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: isCenter ? '0 10px' : '0 6px',
                  opacity: isCenter ? 1 : (isAdjacent ? 0.5 : 0),
                  transform: isCenter ? 'scale(1)' : (isAdjacent ? 'scale(0.80)' : 'scale(0.5)'),
                  transition: 'opacity 320ms, transform 320ms',
                  cursor: isAdjacent ? 'pointer' : 'default',
                  pointerEvents: isAdjacent ? 'auto' : 'none',
                }}
                onClick={isAdjacent ? () => setCurrent(idx) : undefined}
              >
                {p.photo_url ? (
                  <img
                    src={p.photo_url}
                    alt={`${title} — photo ${idx + 1}`}
                    style={{
                      maxWidth: '100%',
                      maxHeight: 'calc(100vh - 180px)',
                      objectFit: 'contain',
                      borderRadius: 10,
                      display: 'block',
                      pointerEvents: 'none',
                    }}
                  />
                ) : (
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12, textAlign: 'center' }}>
                    Photo indisponible
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Flèche gauche */}
        {current > 0 && (
          <button
            onClick={e => { e.stopPropagation(); prev() }}
            aria-label="Photo précédente"
            style={{
              position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)',
              zIndex: 2, ...iconBtn, borderRadius: '50%', width: 34, height: 34,
            }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        {/* Flèche droite */}
        {current < N - 1 && (
          <button
            onClick={e => { e.stopPropagation(); next() }}
            aria-label="Photo suivante"
            style={{
              position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
              zIndex: 2, ...iconBtn, borderRadius: '50%', width: 34, height: 34,
            }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Indicateurs (points) ── */}
      {N > 1 && (
        <div
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, padding: '10px 16px 16px', flexShrink: 0 }}
          onClick={e => e.stopPropagation()}
        >
          {photos.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              aria-label={`Photo ${idx + 1}`}
              style={{
                width: idx === current ? 18 : 6,
                height: 6,
                borderRadius: 3,
                background: idx === current ? 'white' : 'rgba(255,255,255,0.35)',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                transition: 'width 220ms, background 220ms',
              }}
            />
          ))}
        </div>
      )}
    </div>,
    document.body
  )
}
