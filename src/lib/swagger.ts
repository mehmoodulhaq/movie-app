import swaggerJsdoc from 'swagger-jsdoc';

export const getApiDocs = async () => {
    const spec = swaggerJsdoc({
        definition: {
            openapi: '3.0.0',
            info: {
                title: 'Movie App API',
                version: '1.0.0',
                description: 'REST API documentation for the Movie Application',
            },
            components: {
                securitySchemes: {
                    CookieAuth: {
                        type: 'apiKey',
                        in: 'cookie',
                        name: 'token',
                    },
                },
            },
            security: [
                {
                    CookieAuth: [],
                },
            ],
        },
        apis: ['./src/app/api/**/*.ts'], // Path to the API docs
    });
    return spec;
};
