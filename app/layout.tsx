import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const baseUrl = new URL(`${protocol}://${host}`);
  const description =
    "Explore remarkable destinations on an interactive globe, then build a practical vacation plan with costs, entry guidance and travel essentials.";

  return {
    metadataBase: baseUrl,
    title: "YourTour — Explore the world, your way",
    description,
    icons: {
      icon: "/favicon.png",
      shortcut: "/favicon.png",
    },
    openGraph: {
      title: "YourTour — Explore the world, your way",
      description,
      type: "website",
      url: baseUrl,
      images: [
        {
          url: new URL("/og.png", baseUrl),
          width: 1732,
          height: 908,
          alt: "YourTour globe, worldwide destinations and vacation planning",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "YourTour — Explore the world, your way",
      description,
      images: [new URL("/og.png", baseUrl)],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
