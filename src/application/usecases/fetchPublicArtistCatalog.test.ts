import { describe, expect, it, vi } from 'vitest'
import { buildProfileRequestUrl, fetchPublicArtistCatalog } from './fetchPublicArtistCatalog'

describe('fetchPublicArtistCatalog', () => {
  it('appelle le proxy et retourne le catalogue', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          artist: {
            handle: 'noty2686',
            displayName: 'Noty',
            avatarUrl: '',
            description: '',
            fetchedAt: '2026-01-01T00:00:00.000Z',
          },
          tracks: [],
        }),
    })

    const catalog = await fetchPublicArtistCatalog('@noty2686', fetcher as unknown as typeof fetch)
    expect(fetcher).toHaveBeenCalledWith('/api/suno/profile?handle=noty2686')
    expect(catalog.artist.handle).toBe('noty2686')
  })

  it('utilise l API Vercel depuis GitHub Pages', () => {
    expect(buildProfileRequestUrl('noty2686', 'tonylapoche.github.io')).toBe(
      'https://noty-nyto.vercel.app/api/suno/profile?handle=noty2686',
    )
    expect(buildProfileRequestUrl('noty2686', 'localhost')).toBe('/api/suno/profile?handle=noty2686')
  })

  it('rejette un handle invalide', async () => {
    await expect(fetchPublicArtistCatalog('x')).rejects.toThrow('Handle ou URL artiste invalide')
  })

  it('remonte une erreur proxy', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      text: async () => JSON.stringify({ error: 'Artiste introuvable' }),
    })
    await expect(fetchPublicArtistCatalog('missingartist', fetcher as unknown as typeof fetch)).rejects.toThrow(
      'Artiste introuvable',
    )
  })

  it('utilise un message generique si error absente', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => JSON.stringify({}),
    })
    await expect(fetchPublicArtistCatalog('missingartist', fetcher as unknown as typeof fetch)).rejects.toThrow(
      'Echec du scan artiste',
    )
  })

  it('gere une reponse non JSON', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'A server error has occurred',
    })
    await expect(fetchPublicArtistCatalog('noty2686', fetcher as unknown as typeof fetch)).rejects.toThrow(
      /API indisponible/,
    )
  })
})
