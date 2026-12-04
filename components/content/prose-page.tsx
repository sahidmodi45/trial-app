// Shared layout for text pages (help, terms, privacy).
export function ProsePage({
  title,
  updated,
  children,
}: {
  title: string
  updated?: string
  children: React.ReactNode
}) {
  return (
    <article className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-8 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-muted-foreground [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1 [&_ul]:text-muted-foreground">
      <h1 className="text-3xl font-bold">{title}</h1>
      {updated && <p className="text-sm">Last updated {updated}</p>}
      {children}
    </article>
  )
}
