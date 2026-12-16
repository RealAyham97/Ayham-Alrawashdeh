import type { NextConfig } from "next";
import { profile } from "./content/profile";

const config: NextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"] },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "X-Content-Type-Options", value: "nosniff" },
      ],
    },
  ],
  // The CV used to live here, and Google still lists this address.
  redirects: async () => [
    { source: "/Aiham%20AlRawashdeh%20CV.pdf", destination: profile.resumeUrl, permanent: true },
  ],
};

export default config;
