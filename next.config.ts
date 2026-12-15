import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ARY-188: /chatbot is merged into /chat (the page also redirects, this
  // config redirect runs first so old links/bookmarks land on /chat).
  async redirects() {
    return [
      {
        source: "/chatbot",
        destination: "/chat",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        hostname: "lh3.googleusercontent.com",
      },
      {
        hostname: "img.clerk.com",
      },
      {
        hostname: "assets.aceternity.com",
      },
    ],
  },
  reactStrictMode: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
