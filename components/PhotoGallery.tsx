'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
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

  // Swipe tactile
  const touchStartX = useRef<number | null>(null)
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }, [])
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (delta > 50) prev()
    else if (delta < -50) next()
    touchStartX.current = null
  }, [prev, next])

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

  const N = photos.length
  // Chaque slot = 1/3 du conteneur.
  // translateX (% du strip) pour centrer la photo courante.
  const stripTranslateX = `${(1 - current) * (100 / N)}%`

  // La photo centrale est agrandie (scale 1.8 → ~60 % du conteneur).
  // Les photos adjacentes sont à 1/3 de sa taille (scale 0.6 → ~20 %).
  const scaleOf = (idx: number) => {
    const d = Math.abs(idx - current)
    if (d === 0) return 1.8
    if (d === 1) return 0.6
    return 0.2
  }

  const iconBtn: React.CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 56, height: 56, borderRadius: 14,
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: 'white', cursor: 'pointer', flexShrink: 0,
  }

  return createPortal(
    <div
      style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, left: 0,
        zIndex: 9999, background: 'rgba(0,0,0,0.92)',
        display: 'flex', flexDirection: 'column',
        touchAction: 'none',   // empêche le pinch-zoom iOS dans la galerie
      }}
      onClick={onClose}
    >
      {/* ── Barre haute ── */}
      <div
        style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '16px 14px 12px', flexShrink: 0, gap: 12 }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <p style={{
            color: 'white', fontWeight: 800,
            fontSize: 'clamp(36px, 9vw, 48px)',
            margin: 0,
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
          }}>
            {title}
          </p>
          {N > 1 && (
            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 'clamp(18px, 5vw, 24px)', margin: '5px 0 0', fontWeight: 500 }}>
              {current + 1} / {N}
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          aria-label="Fermer"
          style={{
            ...iconBtn,
            border: 'none',
            background: 'rgba(255,255,255,0.22)',
            borderRadius: '50%',
            flexShrink: 0,
            marginTop: 4,
          }}
        >
          <svg width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* ── Carrousel ── */}
      <div
        style={{ flex: 1, overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', minHeight: 0, touchAction: 'pan-y' }}
        onClick={e => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Strip : toutes les photos, chaque slot = 1/3 du conteneur */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            width: `${N * 33.333}%`,
            overflow: 'visible',
            transform: `translateX(${stripTranslateX})`,
            transition: 'transform 320ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {photos.map((p, idx) => {
            const isCenter = idx === current
            const isAdjacent = Math.abs(idx - current) === 1
            const scale = scaleOf(idx)
            const opacity = isCenter ? 1 : (isAdjacent ? 0.5 : 0)

            return (
              <div
                key={p.id}
                style={{
                  width: `${100 / N}%`,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: isCenter ? 2 : 1,
                  opacity,
                  transform: `scale(${scale})`,
                  transition: 'opacity 320ms, transform 320ms',
                  cursor: isCenter ? 'zoom-in' : (isAdjacent ? 'pointer' : 'default'),
                  pointerEvents: isCenter || isAdjacent ? 'auto' : 'none',
                }}
                onClick={
                  isCenter
                    ? e => { e.stopPropagation(); if (p.photo_url) window.open(p.photo_url, '_blank') }
                    : isAdjacent
                      ? e => { e.stopPropagation(); setCurrent(idx) }
                      : undefined
                }
              >
                {p.photo_url ? (
                  <img
                    src={p.photo_url}
                    alt={`${title} — photo ${idx + 1}`}
                    style={{
                      maxWidth: '100%',
                      maxHeight: 'calc(100vh - 180px)',
                      objectFit: 'contain',
                      borderRadius: 8,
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
              zIndex: 10, ...iconBtn, borderRadius: '50%',
            }}
          >
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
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
              zIndex: 10, ...iconBtn, borderRadius: '50%',
            }}
          >
            <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Points de navigation ── */}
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
                height: 6, borderRadius: 3,
                background: idx === current ? 'white' : 'rgba(255,255,255,0.35)',
                border: 'none', cursor: 'pointer', padding: 0,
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
