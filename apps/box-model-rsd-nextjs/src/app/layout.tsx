import { SafeAreaProvider } from 'react-native-safe-area-context';

import './strict.css';
import './global.css';

export const metadata = {
  title: 'Box Model UI',
  description: 'Box Model UI app built on React Strict DOM.',
};

// The provider renders nothing until it has measured the page. Starting values let
// the server render the content too.
const initialMetrics = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SafeAreaProvider initialMetrics={initialMetrics}>
          {children}
        </SafeAreaProvider>
      </body>
    </html>
  );
}
