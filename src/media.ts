// Local file origins can block WebGL textures and CSS masks. The offline
// package supplies the glass and its smaller closing prints as data URLs.
declare const offlineGlass: Record<string, string>

export function media(file: string): string {
  if (import.meta.env.MODE === 'offline' && offlineGlass[file]) return offlineGlass[file]
  return import.meta.env.BASE_URL + 'media/' + file
}
