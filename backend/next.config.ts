import type { NextConfig } from "next";
<<<<<<< HEAD

const nextConfig: NextConfig = {
  // Lets the Expo web app call this API. Set WEB_ORIGIN to the app's public URL when deployed;
  // it falls back to the local Expo dev server.
  async headers() {
    return [{ source: "/api/:path*", headers: [
      { key: "Access-Control-Allow-Origin", value: process.env.WEB_ORIGIN ?? "http://localhost:8081" },
      { key: "Access-Control-Allow-Methods", value: "GET,POST,PUT,PATCH,DELETE,OPTIONS" },
=======
const nextConfig: NextConfig = {
  // Dev only: lets Expo web (localhost:8081) call the API. Lock to the real origin before deploying.
  async headers() {
    return [{ source: "/api/:path*", headers: [
      { key: "Access-Control-Allow-Origin", value: "http://localhost:8081" },
      { key: "Access-Control-Allow-Methods", value: "GET,POST,PUT,OPTIONS" },
>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f
      { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
    ] }];
  },
};
<<<<<<< HEAD
export default nextConfig;
=======
export default nextConfig;
>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f
