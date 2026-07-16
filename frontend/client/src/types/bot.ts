export type FeatureDto = {
  id: number
  code: string
  name: string
}

export type FeatureUpsertPayload = {
  code: string
  name: string
}

export type ServiceFeatureWeightDto = {
  feature_id: number
  code: string
  name: string
  weight: number
}

export type ServiceFeatureWeightUpsertPayload = {
  feature_id: number
  weight: number
}

