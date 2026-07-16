export type PromptFileDto = {
  name: string
  has_override: boolean
}

export type PromptContentDto = {
  name: string
  content: string
  overridden: boolean
}

export type UpdatePromptRequest = {
  content: string
}

