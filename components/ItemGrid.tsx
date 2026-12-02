'use client'

import { useState, useTransition } from 'react'
import ItemCard from './ItemCard'
import PhotoGallery from './PhotoGallery'
import { toggleInterest } from '@/lib/actions'
import type { ItemWithInterests, ItemPhoto } from '@/types'

interface Props {
  items: ItemWithInterests[]
  isAdmin: boolean
}

interface GalleryState {
  title: string
  photos: ItemPhoto[]
}

export default function ItemGrid({ items: initial }: Props) {
  const [items, setItems] = useState(initial)
  const [gallery, setGallery] = useState<GalleryState | null>(null)
  const [, startTransition] = useTransition()

  const handleToggle = (itemId: string, currentlyInterested: boolean) => {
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

  const handleOpenGallery = (item: ItemWithInterests) => {
    // Si item_photos renseigné, on l'utilise
    if (item.photos.length > 0) {
      setGallery({ title: item.title, photos: item.photos })
      return
    }
    // Fallback : construire une photo virtuelle depuis photoUrl
    if (item.photoUrl && item.photo_path) {
      setGallery({
        title: item.title,
        photos: [{
          id: `${item.id}_cover`,
          item_id: item.id,
          photo_path: item.photo_path,
          photo_url: item.photoUrl,
          position: 0,
          is_cover: true,
        }],
      })
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <svg className="mx-auto mb-3 text-slate-300" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
        <p className="text-sm text-slate-400">Aucun objet pour le moment</p>
      </div>
    )
  }

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}>
        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            onToggleInterest={handleToggle}
            onOpenGallery={handleOpenGallery}
          />
        ))}
      </div>

      {gallery && (
        <PhotoGallery
          photos={gallery.photos}
          title={gallery.title}
          initialIndex={0}
          onClose={() => setGallery(null)}
        />
      )}
    </>
  )
}
