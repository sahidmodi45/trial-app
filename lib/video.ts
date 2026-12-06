// Turns a portfolio video link into an embeddable player URL. Instagram
// does not allow simple embeds, so those return null and show as a link.
export function videoEmbedUrl(url: string): string | null {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  const host = u.hostname.replace(/^www\.|^m\./, "")

  if (host === "youtu.be") return youtube(u.pathname.slice(1))
  if (host === "youtube.com") {
    if (u.searchParams.get("v")) return youtube(u.searchParams.get("v")!)
    const m = /^\/(shorts|embed|live)\/([\w-]+)/.exec(u.pathname)
    if (m) return youtube(m[2])
  }
  if (host === "vimeo.com") {
    const m = /^\/(\d+)/.exec(u.pathname)
    if (m) return `https://player.vimeo.com/video/${m[1]}`
  }
  return null
}

// The nocookie domain avoids YouTube tracking cookies until someone presses play.
function youtube(id: string): string | null {
  return /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null
}
