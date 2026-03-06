
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'Ambara Resto - Pengalaman Kuliner Istimewa',
  description: 'Restoran tradisional modern dengan suasana elegan dan hangat di pusat kota.',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: 'https://i.imgur.com/x6SPOOI.png', type: 'image/png' }
    ],
    shortcut: '/favicon.ico',
    apple: 'https://i.imgur.com/x6SPOOI.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
        <FirebaseClientProvider>
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
