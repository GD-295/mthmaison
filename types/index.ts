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

export interface ItemWithInterests extends Item {
  photoUrl: string | null
  interest_count: number
  user_interested: boolean
  interestedUsers: string[]
}

export interface Interest {
  id: string
  item_id: string
  user_id: string
  user_email: string | null
  created_at: string
}
