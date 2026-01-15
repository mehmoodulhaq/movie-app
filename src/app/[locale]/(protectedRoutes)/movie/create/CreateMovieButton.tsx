'use client';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';

export default function CreateMovie() {
    const t = useTranslations('Movies');
    const locale = useLocale();

    return (
        <div className="flex items-center gap-3">
            <span className="text-h3 md:text-h2 text-white font-semibold">
                {t('title')}
            </span>
            <Link
                href={`/${locale}/movie/create`}
                className="text-white hover:text-primary-400 transition-colors mt-2"
                aria-label={t('addMovie')}
            >
                <PlusCircle size={28} strokeWidth={2} />
            </Link>
        </div>
    );
}
