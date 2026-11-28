'use client'

import type { ItemWithInterests } from '@/types'

interface Props {
  item: ItemWithInterests
  isAdmin: boolean
  onToggleInterest: (id: string, currentlyInterested: boolean) => void
}

export default function ItemCard({ item, isAdmin, onToggleInterest }: Props) {
  return (
    <article className="bg-white rounded-lg overflow-hidden border border-slate-200">

      {/* Titre + famille d'origine */}
      <div className="px-2 pt-2 pb-1 flex items-start gap-1 min-h-[32px]">
        <h2 className="text-[10px] font-semibold text-slate-700 leading-tight flex-1 min-w-0 line-clamp-2">
          {item.title}
        </h2>
        {item.origine && (
          <span className="shrink-0 text-[8px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded leading-tight text-right max-w-[42%] break-words">
            {item.origine}
          </span>
        )}
      </div>

      {/* Photo avec overlay statut + cœur */}
      <div className="relative">
        {item.photoUrl ? (
          <a href={item.photoUrl} target="_blank" rel="noreferrer" aria-label="Voir la photo en grand">
            <div className="overflow-hidden bg-slate-100" style={{ aspectRatio: '1 / 1' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.photoUrl}
                alt={item.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </a>
        ) : (
          <div className="bg-slate-100 flex items-center justify-center" style={{ aspectRatio: '1 / 1' }}>
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="#CBD5E1" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </div>
        )}

        {/* Overlay bas : statut à gauche, cœur à droite */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-1.5"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 100%)' }}>
          <span
            className="text-[8px] font-bold px-1.5 py-0.5 rounded-full text-white leading-tight"
            style={{ background: item.status === 'available' ? 'rgba(5,150,105,0.9)' : 'rgba(217,119,6,0.9)' }}
          >
            {item.status === 'available' ? 'Dispo' : 'Choisi'}
          </span>

          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleInterest(item.id, item.user_interested) }}
            className="w-7 h-7 rounded-full flex items-center justify-center bg-white/90 shadow-sm transition-transform active:scale-90"
            aria-label={item.user_interested ? 'Retirer mon intérêt' : 'Marquer comme intéressé'}
          >
            <svg
              width="14" height="14"
              viewBox="0 0 24 24"
              fill={item.user_interested ? '#EF4444' : 'none'}
              stroke={item.user_interested ? '#EF4444' : '#94A3B8'}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {item.interest_count > 0 && (
              <span className="sr-only">{item.interest_count} intéressé{item.interest_count > 1 ? 's' : ''}</span>
            )}
          </button>
        </div>
      </div>

      {/* Description */}
      {item.description && (
        <div className="px-2 py-1.5">
          <p className="text-[9px] text-slate-500 leading-relaxed line-clamp-2">{item.description}</p>
        </div>
      )}

      {/* Compteur d'intérêts visible (non admin) */}
      {!isAdmin && item.interest_count > 0 && (
        <div className="px-2 pb-1.5">
          <span className="text-[9px] text-slate-400">
            {item.interest_count} intéressé{item.interest_count > 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Admin : liste des intéressés sous la carte */}
      {isAdmin && item.interestedUsers.length > 0 && (
        <div className="px-2 pb-2 border-t border-slate-100 pt-1.5 mt-0.5">
          <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-wide mb-1">
            {item.interestedUsers.length} intéressé{item.interestedUsers.length > 1 ? 's' : ''}
          </p>
          {item.interestedUsers.map((email, i) => (
            <p key={i} className="text-[8px] text-blue-600 truncate">{email}</p>
          ))}
        </div>
      )}
    </article>
  )
}
