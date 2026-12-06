// The database stores file paths, never URLs, so the project URL can change
// without a data migration. Both buckets are public, so no signing is needed.
function publicUrl(bucket: string, path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`
}

export function avatarUrl(path: string | null | undefined): string | null {
  return path ? publicUrl("avatars", path) : null
}

export function portfolioUrl(path: string): string {
  return publicUrl("portfolio", path)
}

export function portfolioVideoUrl(path: string): string {
  return publicUrl("portfolio-videos", path)
}
