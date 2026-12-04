import type { MetadataRoute } from "next"

// Lets people add the site to their home screen like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Trial App",
    short_name: "Trial App",
    description: "Book photographers, chefs, DJs and more in Delhi NCR and Mumbai.",
    start_url: "/",
    display: "standalone",
    background_color: "#f1f2f7",
    theme_color: "#3b3fd8",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  }
}
