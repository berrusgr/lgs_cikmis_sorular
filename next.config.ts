import type { NextConfig } from "next";

const isGithubActions = process.env.GITHUB_ACTIONS || false;

const nextConfig: NextConfig = {
  output: "export",
  basePath: isGithubActions ? "/lgs_cikmis_sorular" : "",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
