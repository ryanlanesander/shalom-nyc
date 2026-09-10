import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://shalomccnyc.com"),
  title: {
    default: "Shalom Catholic Community · New York",
    template: "%s · Shalom NYC",
  },
  description:
    "The calendar of the Shalom Catholic Community in New York City — day, week, month and year.",
  openGraph: {
    title: "Shalom Catholic Community · New York",
    description: "Our schedule, our ministries, our common life.",
    url: "https://shalomccnyc.com",
    siteName: "Shalom NYC",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cormorant.variable}>
      <body>{children}</body>
    </html>
  );
}
