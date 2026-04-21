import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Transcribe — Audio to Text",
  description: "Fast, accurate audio transcription powered by Whisper",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="relative z-10 min-h-screen">{children}</body>
    </html>
  );
}
