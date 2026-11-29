import './globals.css';
import { VERSION } from '@/lib/constants';

export const metadata = {
  title: `Hayatımız Oyun - ${VERSION}`,
  description: 'Hayatımız Oyun video arşivi, oynatma listeleri, seriler ve yayın takvimi.',
  robots: 'index, follow',
};

export default function KökYerleşim({ children }) {
  return (
    <html lang="tr" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
