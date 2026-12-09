import type { ArtistCatalog } from '../../domain/entities/track'
import { parseArtistInput } from './parseArtistInput'

const PUBLISHED_API_ORIGIN = 'https://noty-nyto.vercel.app'

export function buildProfileRequestUrl(handle: string, hostname = ''): string {
  const path = `/api/suno/profile?handle=${encodeURIComponent(handle)}`
  const configured = import.meta.env.VITE_API_ORIGIN
  if (typeof configured === 'string' && configured.trim()) {
    return `${configured.replace(/\/$/, '')}${path}`
  }
  if (hostname === 'github.io' || hostname.endsWith('.github.io')) {
    return `${PUBLISHED_API_ORIGIN}${path}`
  }
  return path
}

export async function fetchPublicArtistCatalog(
  input: string,
  fetcher: typeof fetch = fetch,
): Promise<ArtistCatalog> {
  const handle = parseArtistInput(input)
  if (!handle) {
    throw new Error('Handle ou URL artiste invalide')
  }

  const hostname = typeof window === 'undefined' ? '' : window.location.hostname
  const response = await fetcher(buildProfileRequestUrl(handle, hostname))
  const rawText = await response.text()

  let payload: ArtistCatalog | { error?: string }
  try {
    payload = JSON.parse(rawText) as ArtistCatalog | { error?: string }
  } catch {
    throw new Error(
      response.ok
        ? 'Reponse API invalide'
        : `API indisponible (${response.status}). Redeploy Vercel avec le dossier /api.`,
    )
  }

  if (!response.ok) {
    const message = 'error' in payload && payload.error ? payload.error : 'Echec du scan artiste'
    throw new Error(message)
  }

  return payload as ArtistCatalog
}
