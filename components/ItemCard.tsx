'use client'

import type { ItemWithInterests } from '@/types'

interface Props {
  item: ItemWithInterests
  onToggleInterest: (id: string, currentlyInterested: boolean) => void
  onOpenGallery: (item: ItemWithInterests) => void
}

export default function ItemCard({ item, onToggleInterest, onOpenGallery }: Props) {
  const hasPhotos = item.photos.length > 0 || item.photoUrl !== null

  return (
    <article className="bg-white rounded-lg border border-slate-200 flex flex-col">

      {/* Titre + famille */}
      <div className="px-2 pt-2 pb-1.5">
        <p className="font-bold text-slate-800 leading-tight" style={{
          fontSize: 'clamp(13px, 4vw, 15px)',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {item.title}
        </p>
        {item.origine && (
          <p className="font-medium text-blue-500 truncate mt-0.5" style={{ fontSize: 'clamp(10px, 2.8vw, 12px)' }}>
            {item.origine}
          </p>
        )}
      </div>

      {/* Zone photo — overflow:hidden local, cœur contenu dedans */}
      <div
        className="relative overflow-hidden flex-shrink-0"
        style={{ aspectRatio: '1 / 1' }}
      >
        {item.photoUrl ? (
          <button
            type="button"
            onClick={() => onOpenGallery(item)}
            className="absolute inset-0 w-full h-full block"
            aria-label={`Voir les photos de ${item.title}`}
            style={{ padding: 0, border: 'none', background: 'none', cursor: hasPhotos ? 'zoom-in' : 'default' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.photoUrl}
              alt={item.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {/* Badge nombre de photos si > 1 */}
            {item.photos.length > 1 && (
              <span
                className="absolute top-1.5 left-1.5 flex items-center gap-0.5 text-white text-[9px] font-semibold rounded px-1 py-0.5"
                style={{ background: 'rgba(0,0,0,0.5)', zIndex: 5 }}
              >
                <svg width="9" height="9" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10l2.5 3.01L12 10l3.5 4.5H7z" />
                </svg>
                {item.photos.length}
              </span>
            )}
          </button>
        ) : (
          <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
            <svg width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="#CBD5E1" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
            </svg>
          </div>
        )}

        {/* Cœur — dernier dans le DOM, z-index confirmé */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onToggleInterest(item.id, item.user_interested) }}
          aria-label={item.user_interested ? 'Retirer' : 'Je suis intéressé(e)'}
          style={{
            position: 'absolute',
            bottom: 6,
            right: 6,
            zIndex: 10,
            width: 28,
            height: 28,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255,255,255,0.92)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
            touchAction: 'manipulation',
            cursor: 'pointer',
            border: 'none',
            padding: 0,
          }}
        >
          <svg
            width="13" height="13"
            viewBox="0 0 24 24"
            fill={item.user_interested ? '#EF4444' : 'none'}
            stroke={item.user_interested ? '#EF4444' : '#94A3B8'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>

      {/* Description — 1 ligne max */}
      {item.description && (
        <p className="text-slate-500 px-2 pb-2" style={{ fontSize: 'clamp(12px, 3.6vw, 14px)', lineHeight: 1.45 }}>
          {item.description}
        </p>
      )}

    </article>
  )
}
