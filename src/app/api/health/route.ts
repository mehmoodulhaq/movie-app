import prisma from '@/lib/prisma';

export async function GET() {
    try {
        // Simple query to verify Prisma/DB responsiveness
        await prisma.$queryRaw`SELECT 1`;

        return Response.json({
            status: 'healthy',
            database: 'connected',
            client: 'prisma',
            port: process.env.PORT || 'default',
            timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV
        });
    } catch (error: any) {
        console.error('Health check failed:', error);
        return Response.json({
            status: 'unhealthy',
            database: 'disconnected',
            error: error.message,
            timestamp: new Date().toISOString(),
        }, { status: 503 });
    }
}