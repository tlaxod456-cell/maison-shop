import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 외부 이미지(샘플 상품 사진)를 next/image에서 쓰기 위해 허용
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
