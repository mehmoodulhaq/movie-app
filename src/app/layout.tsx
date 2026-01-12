import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/providers/ReduxProvider";
import Wave from "@/components/Wave";
import AuthInitializer from '@/providers/AuthInitializer';
import { Toaster } from 'sonner';

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Movie App",
  description: "Manage your favorite movies",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={montserrat.variable}>
        <div className="relative">
          <ReduxProvider>
            <AuthInitializer />
            {children}
            <Toaster richColors position="top-center" />
          </ReduxProvider>
          <Wave />
        </div>
      </body>
    </html>
  );
}
