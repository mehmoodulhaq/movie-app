import 'reflect-metadata';
import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/providers/ReduxProvider";
import Wave from "@/components/Wave";
import AuthInitializer from '@/providers/AuthInitializer';
import { Toaster } from 'sonner';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales } from '@/config';

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Movie App",
  description: "Manage your favorite movies",
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={montserrat.variable}>
        <div className="relative">
          <NextIntlClientProvider messages={messages}>
            <ReduxProvider>
              <AuthInitializer />
              {children}
              <Toaster richColors position="top-center" />
            </ReduxProvider>
          </NextIntlClientProvider>
          <Wave />
        </div>
      </body>
    </html>
  );
}
