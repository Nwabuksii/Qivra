import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the Expo web app call this API. Set WEB_ORIGIN to the app's public URL when deployed;
  // it falls back to the local Expo dev server.
  async headers() {
    return [{ source: "/api/:path*", headers: [
      { key: "Access-Control-Allow-Origin", value: process.env.WEB_ORIGIN ?? "http://localhost:8081" },
      { key: "Access-Control-Allow-Methods", value: "GET,POST,PUT,PATCH,DELETE,OPTIONS" },
      { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
    ] }];
  },
};
export default nextConfig;
