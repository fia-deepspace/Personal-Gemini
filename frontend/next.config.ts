import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/kb/:path*",
        destination: "http://localhost:8080/upload/:path*",
      },
      {
        source: "/api/chat/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v2/chat/:path*`,
      },
      {
        source: "/api/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/:path*`,
      },
      {
        source: "/oauth/callback",
        destination: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/v2/chat/tools/workspace-mcp/oauth/callback`,
      },
    ];
  },
};

export default nextConfig;
