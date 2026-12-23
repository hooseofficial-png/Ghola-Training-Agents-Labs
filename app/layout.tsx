import { Inter, IBM_Plex_Sans_Thai } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const thai = IBM_Plex_Sans_Thai({ subsets: ['thai'], weight: ['400', '500', '600'], variable: '--font-thai' });

export const metadata = {
  title: 'GHOLA',
  description: 'Create your own agents, train them with your own knowledge and put them to work.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${thai.variable}`}>
      <body>{children}</body>
    </html>
  );
}
