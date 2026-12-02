// Ayudas para los links de YouTube de los episodios del podcast.

export function idYoutube(url?: string): string | null {
  if (!url) return null
  const m =
    url.match(/youtu\.be\/([\w-]{11})/) ||
    url.match(/[?&]v=([\w-]{11})/) ||
    url.match(/youtube\.com\/(?:embed|shorts|live|v)\/([\w-]{11})/)
  return m ? m[1] : null
}

export const miniaturaYoutube = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
