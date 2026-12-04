import Link from "next/link"

const LINKS = [
  { href: "/browse", label: "Browse creatives" },
  { href: "/signup?role=creative", label: "Join as a creative" },
  { href: "/help", label: "Help & FAQ" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
]

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground">
        <div>
          <p className="font-display text-lg font-bold text-foreground">Trial App</p>
          <p>Book creatives in Delhi NCR and Mumbai, for today or any day.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-4">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>&copy; {year} Trial App</p>
      </div>
    </footer>
  )
}
