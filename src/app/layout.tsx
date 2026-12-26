import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { PwaRegister } from '../components/PwaRegister';
import { ReadOnlyProvider } from '../components/ReadOnlyProvider';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2563eb',
};

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  const title = t('title');
  const description = t('description');

  return {
    title,
    description,
    applicationName: t('shortName'),
    appleWebApp: {
      capable: true,
      title: t('shortName'),
      statusBarStyle: 'default',
    },
    openGraph: {
      title,
      description,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ReadOnlyProvider>
            <PwaRegister />
            {children}
          </ReadOnlyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
