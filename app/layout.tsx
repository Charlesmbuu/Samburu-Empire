import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/context/Providers';
import { Navbar } from '@/components/layout/Navbar';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Virtual Mall - Your Ultimate Shopping Experience',
  description: 'Explore multiple stores, book cinema tickets, schedule hospital appointments, and play games in our virtual shopping mall.',
  keywords: ['mall', 'shopping', 'stores', 'cinema', 'games', 'e-commerce'],
  authors: [{ name: 'Virtual Mall Team' }],
  openGraph: {
    title: 'Virtual Mall',
    description: 'A complete shopping mall simulation experience',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <Providers>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>

          {/* ✅ Correct toast container */}
          <Toaster position="top-right" />
          
        </Providers>
      </body>
    </html>
  );
}