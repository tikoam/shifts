export type HttpError = {
  status: number
  code?: string
  message: string
  details?: unknown
}


export class HttpClient {
  constructor(private readonly baseURL = '') { }


  async fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(this.baseURL + path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {})
      },
      cache: 'no-store'
    })


    if (!res.ok) {
      let payload: any = undefined
      try { payload = await res.json() } catch { }
      const err: HttpError = {
        status: res.status,
        code: payload?.code,
        message: payload?.message || res.statusText,
        details: payload?.details
      }
      throw err
    }
    return res.status === 204 ? (undefined as T) : (await res.json()) as T
  }
}