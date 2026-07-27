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
    "Discover remarkable destinations on an interactive globe, understand what makes them special, and sketch a realistic trip budget.";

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
          width: 1735,
          height: 906,
          alt: "YourTour realistic globe travel discovery experience",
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
