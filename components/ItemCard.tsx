'use client'

import type { ItemWithInterests } from '@/types'

interface Props {
  item: ItemWithInterests
  isAdmin: boolean
  onToggleInterest: (id: string, currentlyInterested: boolean) => void
}

export default function ItemCard({ item, isAdmin, onToggleInterest }: Props) {
  return (
    <article className="bg-white rounded-lg border border-slate-200 flex flex-col">

      {/* Titre + famille — 1 ligne fixe */}
      <div className="flex items-center gap-1 px-2 py-1.5" style={{ minHeight: 28 }}>
        <p className="text-[10px] font-semibold text-slate-700 truncate flex-1 min-w-0">
          {item.title}
        </p>
        {item.origine && (
          <span className="text-[8px] font-medium text-blue-500 shrink-0 truncate" style={{ maxWidth: '42%' }}>
            {item.origine}
          </span>
        )}
      </div>

      {/* Zone photo : overflow-hidden ICI (pas sur l'article) pour contenir le cœur */}
      <div
        className="relative overflow-hidden flex-shrink-0"
        style={{ aspectRatio: '1 / 1' }}
      >
        {item.photoUrl ? (
          <a
            href={item.photoUrl}
            target="_blank"
            rel="noreferrer"
            className="absolute inset-0 block"
            aria-label="Voir la photo"
            tabIndex={-1}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.photoUrl}
              alt={item.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </a>
        ) : (
          <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
            <svg width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="#CBD5E1" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
            </svg>
          </div>
        )}

        {/* Cœur — dernier dans le DOM (naturellement au-dessus), z-index confirmé */}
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

      {/* Description — 1 ligne max, ne déborde pas */}
      {item.description && (
        <p className="text-[9px] text-slate-500 truncate px-2 py-1">
          {item.description}
        </p>
      )}

    </article>
  )
}
