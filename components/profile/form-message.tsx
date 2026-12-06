// Inline result line under a form. aria-live so screen readers hear it.
export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (error) {
    return (
      <p className="text-sm text-destructive" aria-live="polite">
        {error}
      </p>
    )
  }
  if (success) {
    return (
      <p className="text-sm text-primary" aria-live="polite">
        {success}
      </p>
    )
  }
  return null
}
