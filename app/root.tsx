import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router';
import '@fontsource-variable/inter';
import { copy, languageOf } from './content/language';
import './styles/app.css';
// Reserve the illustration's height before the router restores #projects.
import './components/scene/workstation.css';
import './styles/motion.css';

export function Layout({ children }: { children: React.ReactNode }) {
  const locale = languageOf(useLocation().pathname);
  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0c0b14" />
        <style>{'@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }'}</style>
        <link rel="icon" type="image/png" href="/favicon.png" />
        <Meta />
        <Links />
      </head>
      <body>
        <a className="skip-link" href="#main">{copy[locale].skip}</a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() { return <Outlet />; }
