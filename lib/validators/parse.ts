import { z, type ZodType, type ZodError } from 'zod'
import { ServiceError } from '@/lib/services/errors'

export function formatZodError(error: ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length ? issue.path.join('.') : 'body'
      return `${path}: ${issue.message}`
    })
    .join('; ')
}

export function parseData<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw ServiceError.validation(formatZodError(result.error), 422)
  }
  return result.data
}

export async function parseJsonBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let json: unknown
  try {
    json = await request.json()
  } catch {
    throw ServiceError.validation('请求体不是有效的 JSON', 400)
  }
  return parseData(schema, json)
}

export function parseSearchParams<T>(searchParams: URLSearchParams, schema: ZodType<T>): T {
  const obj: Record<string, string> = {}
  searchParams.forEach((value, key) => {
    obj[key] = value
  })
  return parseData(schema, obj)
}

export function parseRouteId(raw: string): number {
  return parseData(z.coerce.number().int().positive(), raw)
}
