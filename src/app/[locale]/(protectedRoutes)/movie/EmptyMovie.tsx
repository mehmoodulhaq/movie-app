'use client';

import Button from '@/components/Button';
import LogoutButton from '@/components/LogoutButton';
import Wave from '@/components/Wave';
import Spinner from '@/components/Spinner';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import LocaleSwitcher from '@/components/LocaleSwitcher';

interface EmptyMovieProps {
    loading?: boolean;
}

export default function EmptyMovie({ loading = false }: EmptyMovieProps) {
    const t = useTranslations('Movies');
    const locale = useLocale();
    const router = useRouter();

    return (
        <div className="relative min-h-screen w-full bg-background-300 overflow-hidden flex flex-col">
            {/* Header */}
            <header className="relative z-50 px-6 py-6 sm:px-10 sm:py-10 flex items-center justify-end">
                <div className="flex items-center gap-3">
                    <LocaleSwitcher />
                    <LogoutButton />
                </div>
            </header>

            <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 -mt-20">
                {loading ? (
                    <div className="flex flex-col items-center gap-4">
                        <Spinner size="lg" className="text-white" />
                        <p className="text-h3 sm:text-h3 text-white font-semibold">
                            {t('fetchingData')}
                        </p>
                    </div>
                ) : (
                    <div className="w-full max-w-428 sm:max-w-300 flex flex-col items-center text-center space-y-10">
                        {/* Title - h2 on desktop, h3 on mobile */}
                        <span className="h3 sm:h2 text-white w-full font-semibold">
                            {t('emptyState')}
                        </span>

                        {/* Add Button - uses your .btn-primary style */}
                        <Button
                            variant="primary"
                            size="sm"
                            className="w-full sm:max-w-[202px] h-[56px] rounded-[10px] text-body-regular font-bold"
                            onClick={() => {
                                router.push(`/${locale}/movie/create`);
                            }}
                        >
                            {t('addNewMovie')}
                        </Button>
                    </div>
                )}
            </main>
            <Wave />
        </div>
    );
}