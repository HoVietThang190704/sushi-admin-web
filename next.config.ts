import type { NextConfig } from "next";
import path from "path";

const allowedDevOrigins = process.env.ALLOWED_DEV_ORIGINS
  ? process.env.ALLOWED_DEV_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['localhost:3005'];

const workspaceRoot =
  process.env.DOCKER_BUILD === '1'
    ? __dirname
    : path.resolve(__dirname, '../../');

const nextConfig: NextConfig = {
  ...(process.env.DOCKER_BUILD === '1'
    ? { output: 'standalone', outputFileTracingRoot: workspaceRoot }
    : {}),
  allowedDevOrigins,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.INTERNAL_API_URL || 'http://localhost:3000'}/api/:path*`,
      },
    ];
  },
  turbopack: {
    root: workspaceRoot,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
