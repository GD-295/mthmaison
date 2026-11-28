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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

      {/* Photo — tap pour ouvrir dans un nouvel onglet (zoom natif du navigateur) */}
      {item.photoUrl ? (
        <button onClick={openPhoto} className="block w-full" aria-label="Ouvrir la photo">
          <div className="w-full aspect-[4/3] bg-gray-100 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.photoUrl}
              alt={item.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        </button>
      ) : (
        <div className="w-full aspect-[4/3] bg-gray-50 flex items-center justify-center text-gray-300 text-5xl">
          📦
        </div>
      )}

      <div className="p-4">
        {/* Titre + statut */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <h2 className="text-base font-semibold text-gray-900 leading-snug">{item.title}</h2>
          <span className={`flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium mt-0.5 ${
            item.status === 'available'
              ? 'bg-green-100 text-green-700'
              : 'bg-orange-100 text-orange-700'
          }`}>
            {item.status === 'available' ? 'Disponible' : 'Choisi'}
          </span>
        </div>

        {item.origine && (
          <p className="text-xs text-amber-700 font-medium mb-2">📦 {item.origine}</p>
        )}

        {item.description && (
          <p className="text-sm text-gray-500 mb-3 leading-relaxed">{item.description}</p>
        )}

        {/* Bouton intérêt */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <button
            onClick={() => onToggleInterest(item.id, item.user_interested)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition active:scale-95 ${
              item.user_interested
                ? 'bg-amber-100 text-amber-900'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>{item.user_interested ? '⭐' : '☆'}</span>
            <span>{item.user_interested ? 'Intéressé(e)' : 'Je suis intéressé(e)'}</span>
          </button>

          {item.interest_count > 0 && (
            <span className="text-xs text-gray-400">
              {item.interest_count} intéressé{item.interest_count > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Admin : liste des personnes intéressées */}
        {isAdmin && item.interestedUsers.length > 0 && (
          <div className="mt-3 p-3 bg-amber-50 rounded-xl">
            <p className="text-xs font-semibold text-amber-800 mb-1">👥 Intéressé(s) :</p>
            {item.interestedUsers.map((email, i) => (
              <p key={i} className="text-xs text-amber-900">• {email}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
