/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: false,
  basePath: "/admin",
  assetPrefix: "/admin",
};

export default nextConfig;
