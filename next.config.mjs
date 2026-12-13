export default {
  poweredByHeader: false,
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Frame-Options": "DENY",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "no-referrer",
          "Content-Security-Policy":
            "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};
