export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export const metadata = {
  metadataBase: new URL("https://dolcedemia.com"),
  title: "Dolce de Mia | Chocolate & Coffee — Sakarya / Korucuk",
  description: "Dolce de Mia — Çikolatanın en tatlı hali, eşsiz kahve lezzeti. Sakarya Korucuk'ta modern chocolate & coffee deneyimi. Her gün 09:00 – 00:00.",
  alternates: {
    canonical: "/"
  },
  icons: {
    icon: [
      { url: "/assets/favicon-32.png?v=2", type: "image/png", sizes: "32x32" },
      { url: "/favicon.ico?v=2", sizes: "any" }
    ],
    apple: "/assets/apple-touch-icon.png?v=2"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Outfit:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
