/** @type {import('next').NextConfig} */
const repoName = "251015_AuroraCalendar";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ? `/${repoName}` : "";

const nextConfig = {
  reactStrictMode: true,
  output: "export",
  assetPrefix: basePath || undefined,
  basePath: basePath || undefined,
  images: {
    unoptimized: true
  }
};

module.exports = nextConfig;
