import { AppDataSource, initializeDatabase } from '@/lib/db';

export async function GET() {
    try {
        await initializeDatabase();

        // Simple query to verify DB responsiveness
        await AppDataSource.query('SELECT 1');

        return Response.json({
            status: 'healthy',
            database: 'connected',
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