'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { locales } from '@/config';
import { useState } from 'react';
import { Globe } from 'lucide-react';

export default function LocaleSwitcher() {
    const t = useTranslations('Common');
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    const onSelectChange = (nextLocale: string) => {
        // pathname is like /en/movie or /es/movie
        // We want to replace the first segment with the new locale
        const segments = pathname.split('/');
        segments[1] = nextLocale;
        const newPathname = segments.join('/');

        router.push(newPathname);
        setIsOpen(false);
    };

    const languageNames: Record<string, string> = {
        en: 'English',
        es: 'Español'
    };

    return (
        <div className="relative inline-block text-left">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 text-white bg-background-400 rounded-[10px] border border-input-400 hover:bg-input-400 transition-colors"
            >
                <Globe size={18} />
                <span className="uppercase font-medium">{locale}</span>
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-32 origin-top-right rounded-[10px] bg-background-400 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-20 overflow-hidden border border-input-400">
                        <div className="py-1">
                            {locales.map((cur) => (
                                <button
                                    key={cur}
                                    onClick={() => onSelectChange(cur)}
                                    className={`block w-full px-4 py-2 text-sm text-left transition-colors ${locale === cur
                                            ? 'bg-primary-500 text-white'
                                            : 'text-white hover:bg-input-400'
                                        }`}
                                >
                                    {languageNames[cur]}
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
