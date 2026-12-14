import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function RootHtml({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
        />
        <meta name="theme-color" content="#0D0806" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <title>Sadhana Sanctum — Naam Jap</title>
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html, body {
                margin: 0;
                padding: 0;
                height: 100%;
                background-color: #070403;
                overflow: hidden;
                display: flex;
                justify-content: center;
                align-items: center;
              }
              #root {
                width: 100%;
                max-width: 430px;
                height: 100dvh;
                max-height: 932px;
                position: relative;
                overflow: hidden;
                background-color: #0D0806;
                box-shadow: 0 24px 80px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(255, 193, 94, 0.14);
              }
              @media (max-width: 480px) {
                #root {
                  max-width: 100%;
                  max-height: 100dvh;
                  box-shadow: none;
                }
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
