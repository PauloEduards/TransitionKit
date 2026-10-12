import {
    TransitionProvider,
    TransitionRenderer,
} from "@transition-system/core";

import "./globals.css";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR" data-scroll-behavior="smooth">
            <body>
                <TransitionProvider>
                    {children}
                    <TransitionRenderer />
                </TransitionProvider>
            </body>
        </html>
    );
}