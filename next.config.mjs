/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Run PostCSS in worker threads, not child processes that connect back over
    // 127.0.0.1: Hostinger's build sandbox refuses loopback connections.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
};

export default nextConfig;
