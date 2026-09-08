/// <reference types="vite/client" />

import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { AudioControls } from '../components/audio/AudioControls';
import { AudioEngine } from '../components/audio/AudioEngine';
import { SiteChrome } from '../components/layout/SiteChrome';
import { NavMenu } from '../components/nav/NavMenu';
import { ThemeSync } from '../components/theme/ThemeSync';
import { PREFS_STORAGE_KEY, usePrefsStore } from '../stores/prefsStore';
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from '../data/site';
import appCss from '../styles/app.css?url';
import { cinematicEase } from '../styles/motion';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover',
      },
      { title: SITE_TITLE },
      { name: 'description', content: SITE_DESCRIPTION },
      { name: 'author', content: SITE_NAME },
      { name: 'robots', content: 'index, follow' },
      { name: 'theme-color', content: '#0a0a0a' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:locale', content: 'en' },
      { name: 'twitter:card', content: 'summary' },
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: SITE_NAME,
          alternateName: 'MRC',
          jobTitle: 'Music Producer and Mixing Engineer',
          url: `${SITE_URL}/`,
          description: SITE_DESCRIPTION,
        },
      },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  const theme = usePrefsStore((state) => state.theme);

  return (
    <html lang='en' data-theme={theme} suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(PREFS_STORAGE_KEY)})||'{}');if(p.theme==='light')document.documentElement.dataset.theme='light'}catch(e){}`,
          }}
        />
      </head>
      <body className='min-h-lvh bg-page text-ink antialiased'>
        <ThemeSync />
        <MotionConfig reducedMotion='user' transition={{ ease: cinematicEase }}>
          <div className='flex h-dvh touch-pan-y flex-col'>
            <SiteChrome />
            {children}
            <AudioEngine />
            <AudioControls />
            <NavMenu />
          </div>
        </MotionConfig>
        <Scripts />
      </body>
    </html>
  );
}
