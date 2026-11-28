'use client'

import { useState, useTransition } from 'react'
import ItemCard from './ItemCard'
import { toggleInterest } from '@/lib/actions'
import type { ItemWithInterests } from '@/types'

interface Props {
  items: ItemWithInterests[]
  isAdmin: boolean
}

export default function ItemGrid({ items: initial, isAdmin }: Props) {
  const [items, setItems] = useState(initial)
  const [, startTransition] = useTransition()

  const handleToggle = (itemId: string, currentlyInterested: boolean) => {
    // Mise à jour optimiste immédiate (l'interface réagit sans attendre le serveur)
    setItems((prev) =>
      prev.map((item) =>
        item.id !== itemId
          ? item
          : {
              ...item,
              user_interested: !currentlyInterested,
              interest_count: currentlyInterested
                ? item.interest_count - 1
                : item.interest_count + 1,
            }
      )
    )

    startTransition(async () => {
      await toggleInterest(itemId, currentlyInterested)
    })
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20 text-gray-300">
        <p className="text-6xl mb-4">📦</p>
        <p className="text-sm">Aucun objet pour le moment</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <ItemCard
          key={item.id}
          item={item}
          isAdmin={isAdmin}
          onToggleInterest={handleToggle}
        />
      ))}
    </div>
  )
}
