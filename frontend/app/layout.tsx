// frontend/app/layout.tsx
import './globals.css';
import type { Metadata } from 'next';
// Shared navigation and footer.
import { Navbar } from '../components/ui/Layout/Navbar';
import { Footer } from '../components/ui/Layout/Footer';
import { Providers } from '../components/Providers';

export const metadata: Metadata = {
  title: 'BOM Finder | AI Hardware Architect',
  description: 'From abstract ideas to sourced BOMs in seconds.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-app-bg text-text-main antialiased min-h-screen flex flex-col">
        <Providers>
            {/* Fixed top navigation */}
            <Navbar />

            {/* Top padding prevents the fixed navigation from covering content. */}
            <div className="flex-grow pt-20">
                {children}
            </div>

            {/* Shared footer */}
            <Footer />
        </Providers>
      </body>
    </html>
  );
}
