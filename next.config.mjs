/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  async rewrites() {
    return [{ source: "/atlas", destination: "/atlas.html" }];
  },
};
