/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@royal-cut/types'],
  images: { remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }] },
};
module.exports = nextConfig;
