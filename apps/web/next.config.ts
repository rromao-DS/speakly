import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@speakly/shared"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.speakly.app" },
      { protocol: "https", hostname: "api.dicebear.com" },
    ],
  },
};

export default nextConfig;
