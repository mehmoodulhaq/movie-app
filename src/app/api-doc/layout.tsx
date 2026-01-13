import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'API Documentation | Movie App',
    description: 'Interactive API documentation for the Movie App',
};

export default function ApiDocLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                {children}
            </body>
        </html>
    );
}
