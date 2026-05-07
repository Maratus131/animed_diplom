export type ChatAction =
  | 'RECOMMEND_SERVICE'
  | 'CLINIC_INFO'
  | 'OFFER_BOOKING_AUTH'
  | 'OFFER_LEAVE_CONTACTS_GUEST'
  | 'FALLBACK'

export type ChatServiceRecommendation = {
  id: number
  name: string
  price: number
  duration_minutes: number
  description: string | null
}

export type ChatMessageResponse = {
  session_id: string
  action: ChatAction
  message: string
  service: ChatServiceRecommendation | null
  summary: string | null
  suggest_booking: boolean
  suggest_leave_contacts: boolean
}

