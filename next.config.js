/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        // Serve images as they are, so visitors and crawlers don't use up
        // Vercel's Image Optimization quota. Run optimize-images.js for new images.
        unoptimized: true,
    },
};

module.exports = nextConfig;
