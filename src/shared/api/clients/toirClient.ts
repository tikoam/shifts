import { HttpClient } from './base'

export const toirClient = new HttpClient(process.env.NEXT_PUBLIC_TOIR_BASEURL || '')