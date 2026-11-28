'use client'

import type { ItemWithInterests } from '@/types'

interface Props {
  item: ItemWithInterests
  isAdmin: boolean
  onToggleInterest: (id: string, currentlyInterested: boolean) => void
}

export default function ItemCard({ item, isAdmin, onToggleInterest }: Props) {
  const openPhoto = () => item.photoUrl && window.open(item.photoUrl, '_blank')

  return (
    <article
      className="bg-white rounded-2xl overflow-hidden transition-shadow duration-300"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.05)' }}
    >
      {/* Photo */}
      <div className="relative">
        {item.photoUrl ? (
          <button onClick={openPhoto} className="block w-full" aria-label="Ouvrir la photo en grand">
            <div className="w-full overflow-hidden" style={{ aspectRatio: '4/3' }}>
              <img
                src={item.photoUrl}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                loading="lazy"
              />
            </div>
          </button>
        ) : (
          <div className="w-full flex items-center justify-center bg-gray-100" style={{ aspectRatio: '4/3' }}>
            <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="#D1D0CB" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Badges superposés sur la photo */}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2 pointer-events-none">
          {item.origine ? (
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full text-white"
              style={{ background: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(8px)' }}
            >
              {item.origine}
            </span>
          ) : (
            <span />
          )}

          <span
            className="text-xs font-bold px-2.5 py-1 rounded-full text-white shrink-0"
            style={
              item.status === 'available'
                ? { background: 'rgba(16,185,129,0.92)', backdropFilter: 'blur(8px)' }
                : { background: 'rgba(245,158,11,0.92)', backdropFilter: 'blur(8px)' }
            }
          >
            {item.status === 'available' ? 'Disponible' : 'Choisi'}
          </span>
        </div>
      </div>

      {/* Contenu */}
      <div className="p-4 space-y-3">

        {/* Titre + description */}
        <div>
          <h2 className="text-[0.9375rem] font-bold text-[#1C1B18] leading-snug">
            {item.title}
          </h2>
          {item.description && (
            <p className="text-sm text-[#6B6963] leading-relaxed mt-1 line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        {/* Bouton intérêt */}
        <button
          onClick={() => onToggleInterest(item.id, item.user_interested)}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all active:scale-[0.97]"
          style={
            item.user_interested
              ? { background: '#1C1B18', color: '#FFFFFF' }
              : { background: '#F5F4F0', color: '#1C1B18' }
          }
        >
          <span className="flex items-center gap-2">
            <svg
              width="15" height="15"
              fill={item.user_interested ? 'currentColor' : 'none'}
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {item.user_interested ? 'Je suis intéressé(e)' : 'Je veux cet objet'}
          </span>

          {item.interest_count > 0 && (
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0"
              style={
                item.user_interested
                  ? { background: 'rgba(255,255,255,0.18)', color: '#FFFFFF' }
                  : { background: 'rgba(0,0,0,0.08)', color: '#6B6963' }
              }
            >
              {item.interest_count}
            </span>
          )}
        </button>

        {/* Admin : liste des intéressés */}
        {isAdmin && item.interestedUsers.length > 0 && (
          <div className="pt-3 border-t border-gray-100">
            <p className="text-xs font-semibold text-[#A5A49F] uppercase tracking-wider mb-2">
              {item.interestedUsers.length} intéressé{item.interestedUsers.length > 1 ? 's' : ''}
            </p>
            <div className="space-y-1">
              {item.interestedUsers.map((email, i) => (
                <p key={i} className="text-xs text-[#6B6963] font-medium">
                  {email}
                </p>
              ))}
            </div>
          </div>
        )}

      </div>
    </article>
  )
}
