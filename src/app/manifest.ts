import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Blueprint",
    short_name: "The Blueprint",
    description: "LA Marathon 4:30 · March 7, 2027",
    start_url: "/",
    display: "standalone",
    background_color: "#071422",
    theme_color: "#071422",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
