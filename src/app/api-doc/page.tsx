import { getApiDocs } from '@/lib/swagger';
import ReactSwagger from './react-swagger';

export default async function ApiDocPage() {
    const spec = await getApiDocs();
    return (
        <section className="container mx-auto py-10 bg-white min-h-screen">
            <ReactSwagger spec={spec} />
        </section>
    );
}
