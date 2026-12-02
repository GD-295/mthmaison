export type ItemStatus = 'available' | 'chosen'

export interface Item {
  id: string
  title: string
  description: string | null
  origine: string | null
  status: ItemStatus
  photo_path: string | null
  created_at: string
}

export interface ItemPhoto {
  id: string
  item_id: string
  photo_path: string
  photo_url: string | null
  position: number
  is_cover: boolean
}

export interface ItemWithInterests extends Item {
  photoUrl: string | null       // URL signée de la photo de couverture
  interest_count: number
  user_interested: boolean
  interestedUsers: string[]
  photos: ItemPhoto[]           // toutes les photos avec URL signées
}

export interface Interest {
  id: string
  item_id: string
  user_id: string
  user_email: string | null
  created_at: string
}
