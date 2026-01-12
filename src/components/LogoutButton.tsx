'use client';

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function LogoutButton() {
    const router = useRouter();
    const { logOut } = useAuth();

    const handleLogout = async () => {
        await logOut();
        router.push('/signin');
    };

    return (
        <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-white hover:text-neutral-300 transition-colors text-body-regular font-semibold"
        >
            <span>Logout</span>
            <LogOut size={20} />
        </button>
    );
}