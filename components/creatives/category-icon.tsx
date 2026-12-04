import {
  Brush,
  Camera,
  ChefHat,
  Disc3,
  Film,
  Music,
  Palette,
  Shirt,
  Sparkles,
  Video,
  type LucideIcon,
} from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  photographer: Camera,
  videographer: Video,
  editor: Film,
  musician: Music,
  dj: Disc3,
  chef: ChefHat,
  artist: Palette,
  fashion_designer: Shirt,
  makeup_artist: Brush,
}

export function categoryIcon(category: string): LucideIcon {
  return ICONS[category] ?? Sparkles
}

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = ICONS[category] ?? Sparkles
  return <Icon className={className} aria-hidden />
}
