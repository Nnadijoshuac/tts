import './globals.css';
import { GeistSans } from "geist/font/sans";
import dynamic from 'next/dynamic';
import 'react-toastify/dist/ReactToastify.css';

const DynamicPdfWorkerSetup = dynamic(() => import('@/components/PdfWorkerSetup'), { ssr: false });
const DynamicToastContainer = dynamic(() => import('react-toastify').then(mod => mod.ToastContainer), { ssr: false });

export const metadata = {
  title: 'Serenity - Your Personal Book Reader',
  description: 'A beautiful and modern text-to-speech book reader app.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body className={`h-full ${GeistSans.className}`}>
        <DynamicPdfWorkerSetup />
        <DynamicToastContainer />
        <div id="root" className="h-full">
          {children}
        </div>
      </body>
    </html>
  )
}

