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
    <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.07), 0 1px 3px rgba(0,0,0,0.04)' }}>

      {/* Photo */}
      {item.photoUrl ? (
        <button onClick={openPhoto} className="block w-full" aria-label="Ouvrir la photo">
          <div className="w-full overflow-hidden" style={{ aspectRatio: '4/3' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.photoUrl}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              loading="lazy"
            />
          </div>
        </button>
      ) : (
        <div className="w-full flex items-center justify-center text-5xl text-gray-200" style={{ aspectRatio: '4/3', background: '#f5f4f2' }}>
          📦
        </div>
      )}

      <div className="p-4">
        {/* En-tête : titre + badge statut */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <h2 className="text-base font-bold text-gray-900 leading-snug flex-1">{item.title}</h2>
          <span
            className="flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-full mt-0.5"
            style={item.status === 'available'
              ? { background: '#ecfdf5', color: '#065f46' }
              : { background: '#fff7ed', color: '#9a3412' }
            }
          >
            {item.status === 'available' ? '✓ Disponible' : '◉ Choisi'}
          </span>
        </div>

        {/* Origine */}
        {item.origine && (
          <div className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full mb-2" style={{ background: '#fdf3ec', color: '#c2612a' }}>
            <span>📦</span>
            <span>{item.origine}</span>
          </div>
        )}

        {/* Description */}
        {item.description && (
          <p className="text-sm text-gray-500 leading-relaxed mb-3">{item.description}</p>
        )}

        {/* Intérêt */}
        <div className="flex items-center justify-between pt-3 mt-1 border-t border-gray-100">
          <button
            onClick={() => onToggleInterest(item.id, item.user_interested)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all active:scale-95"
            style={item.user_interested
              ? { background: '#fdf3ec', color: '#9c3a0e' }
              : { background: '#f4f4f4', color: '#666' }
            }
          >
            <span style={{ fontSize: 16 }}>{item.user_interested ? '⭐' : '☆'}</span>
            <span>{item.user_interested ? 'Intéressé(e)' : 'Je veux cet objet'}</span>
          </button>

          {item.interest_count > 0 && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: '#f4f4f4', color: '#888' }}>
              {item.interest_count} 🙋
            </span>
          )}
        </div>

        {/* Admin : liste des intéressés */}
        {isAdmin && item.interestedUsers.length > 0 && (
          <div className="mt-3 rounded-2xl p-3" style={{ background: '#fdf3ec' }}>
            <p className="text-xs font-bold mb-1.5" style={{ color: '#9c3a0e' }}>👥 Intéressés :</p>
            <div className="space-y-0.5">
              {item.interestedUsers.map((email, i) => (
                <p key={i} className="text-xs" style={{ color: '#c2612a' }}>• {email}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
