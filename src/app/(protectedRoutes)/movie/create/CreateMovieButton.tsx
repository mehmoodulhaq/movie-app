
'use client';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

export default function CreateMovie() {
    return (
        <div className="flex items-center gap-3">
            <span className="text-h3 md:text-h2 text-white font-semibold">
                My movies
            </span>
            <Link
                href="/movie/create"
                className="text-white hover:text-primary-400 transition-colors mt-2"
                aria-label="Add new movie"
            >
                <PlusCircle size={28} strokeWidth={2} />
            </Link>
        </div>
    );
}
