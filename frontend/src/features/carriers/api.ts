import { api } from '../../api/client'

export interface Carrier {
  id: number
  code: string
  name: string
  email: string | null
  gstin: string | null
  isActive: boolean
}

export interface NewCarrier {
  code: string
  name: string
  email: string
  gstin: string
}

export const getCarriers = (signal?: AbortSignal) => api.get<Carrier[]>('/carriers', signal)

export const createCarrier = (carrier: NewCarrier) => api.post<{ id: number }>('/carriers', carrier)
