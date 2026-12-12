import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // В учебном проекте индикатор Next.js перекрывает мобильные скриншоты.
  devIndicators: false,
  // Панель открывают и по localhost, и по 127.0.0.1. Без этого Next.js
  // блокирует свои dev-ресурсы как cross-origin и клиентский JS не оживает.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default nextConfig;
