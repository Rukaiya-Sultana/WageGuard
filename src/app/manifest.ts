import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WageGuard",
    short_name: "WageGuard",
    description: "Check your pay and keep a record of your wages.",
    start_url: "/audit",
    scope: "/",
    display: "standalone",
    background_color: "#f7f8f4",
    theme_color: "#102c26",
    icons: [
      { src: "/wageguard-192.png", sizes: "192x192", type: "image/png" },
      { src: "/wageguard-512.png", sizes: "512x512", type: "image/png" },
      { src: "/wageguard-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
