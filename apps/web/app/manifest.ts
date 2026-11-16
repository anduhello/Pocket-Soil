import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "小土壤 · Pocket Soil",
    short_name: "小土壤",
    description: "把散落各处的收藏，变成能被整理、重新发现并真正用起来的私人灵感土壤。",
    background_color: "#fdfdf9",
    theme_color: "#fdfdf9",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    icons: [
      {
        src: "/seedbed/little-soil-mark.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/seedbed/little-soil-mark.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    screenshots: [
      {
        src: "/screenshots/desktop.png",
        sizes: "3840x2307",
        type: "image/png",
        form_factor: "wide",
        label: "Pocket Soil desktop inspiration library",
      },
      {
        src: "/screenshots/mobile.png",
        sizes: "692x1498",
        type: "image/png",
        form_factor: "narrow",
        label: "Pocket Soil mobile inspiration library",
      },
    ],
  };
}
