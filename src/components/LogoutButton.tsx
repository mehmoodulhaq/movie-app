'use client';

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useTranslations, useLocale } from 'next-intl';

export default function LogoutButton() {
    const t = useTranslations('Common');
    const locale = useLocale();
    const router = useRouter();
    const { logOut } = useAuth();

    const handleLogout = async () => {
        await logOut();
        router.push(`/${locale}/signin`);
    };

    return (
        <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-white hover:text-neutral-300 transition-colors text-body-regular font-semibold"
        >
            <span>{t('logout')}</span>
            <LogOut size={20} />
        </button>
    );
}