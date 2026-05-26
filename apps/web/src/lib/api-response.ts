import { AxiosError, AxiosResponse } from "axios"

export interface ApiEnvelope<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

/** Unwrap `{ success, data }` responses from the Express API. */
export function unwrapApiData<T>(response: AxiosResponse): T {
  const body = response.data as ApiEnvelope<T> | T
  if (body && typeof body === "object" && "success" in body && "data" in body) {
    return (body as ApiEnvelope<T>).data as T
  }
  return body as T
}

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiEnvelope | undefined
    if (data?.error) return data.error
    if (data?.message) return data.message
    if (error.message) return error.message
  }
  if (error instanceof Error) return error.message
  return fallback
}
