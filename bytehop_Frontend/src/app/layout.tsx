'use client';

import './globals.css';
import { ThemeProvider } from 'next-themes';
import CustomCursor from './components/CustomCursor';
import SpaceBackground from './components/SpaceBackground';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>ByteHop — P2P File Sharing</title>
        <meta name="description" content="Share files instantly across the cosmos. No limits. No tracking." />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🚀</text></svg>" />
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {/* Noise texture overlay */}
          <div className="noise-overlay" />

          {/* Animated space background */}
          <SpaceBackground />

          {/* Custom cursor */}
          <CustomCursor />

          {/* Main content */}
          <main className="relative z-10 min-h-screen">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
