type Primitive = string | number | boolean | null | undefined

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') {
    return false
  }

  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function toSnakeCaseKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[-\s]+/g, '_')
    .toLowerCase()
}

export function toSnakeCaseDeep<T>(input: T): T {
  if (input == null) {
    return input
  }

  const value = input as unknown

  if (typeof value !== 'object') {
    return input
  }

  if (value instanceof Date) {
    return input
  }

  if (typeof FormData !== 'undefined' && value instanceof FormData) {
    return input
  }

  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    return input
  }

  if (Array.isArray(value)) {
    return value.map((item) => toSnakeCaseDeep(item)) as T
  }

  if (!isPlainObject(value)) {
    return input
  }

  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(value)) {
    const nextKey = toSnakeCaseKey(k)
    out[nextKey] = toSnakeCaseDeep(v)
  }

  return out as T
}

export function toSnakeCaseParams(
  params: unknown,
): unknown {
  if (!params || typeof params !== 'object') {
    return params
  }

  if (Array.isArray(params)) {
    return params
  }

  if (!isPlainObject(params)) {
    return params
  }

  return toSnakeCaseDeep(params)
}

export function snakeCaseKey(key: string): string {
  return toSnakeCaseKey(key)
}

function toCamelCaseKey(key: string): string {
  return key
    .split('_')
    .map((word, index) => 
      index === 0 ? word : word[0].toUpperCase() + word.slice(1).toLowerCase()
    )
    .join('')
}

export function toCamelCaseDeep<T>(input: T): T {
  if (input == null) {
    return input
  }

  const value = input as unknown

  if (typeof value !== 'object') {
    return input
  }

  if (value instanceof Date) {
    return input
  }

  if (typeof FormData !== 'undefined' && value instanceof FormData) {
    return input
  }

  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    return input
  }

  if (Array.isArray(value)) {
    return value.map((item) => toCamelCaseDeep(item)) as T
  }

  if (!isPlainObject(value)) {
    return input
  }

  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(value)) {
    const nextKey = toCamelCaseKey(k)
    out[nextKey] = toCamelCaseDeep(v)
  }

  return out as T
}

export type { Primitive }
