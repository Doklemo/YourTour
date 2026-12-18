import type { Metadata } from "next";
import { headers } from "next/headers";
import { TravelDefaults } from "./components/TravelDefaults";
import { travelDefaults } from "./travel-defaults";
import { Monitoring } from "./components/Monitoring";
import "./design-tokens.css";
import "./globals.css";
import "./typography.css";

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
          url: new URL("/yourtour-social-v2.png", baseUrl),
          width: 1672,
          height: 941,
          alt: "YourTour globe overlooking Portugal and Western Europe",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "YourTour — Explore the world, your way",
      description,
      images: [new URL("/yourtour-social-v2.png", baseUrl)],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            if (localStorage.getItem("yourtour-theme") === "dark") {
              document.documentElement.dataset.theme = "dark";
            }
          } catch {}
        ` }} />
        <Monitoring />
        <TravelDefaults defaults={travelDefaults(await headers())}>{children}</TravelDefaults>
      </body>
    </html>
  );
}
