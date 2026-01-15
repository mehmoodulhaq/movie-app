'use client';

import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';

interface MovieCardProps {
    id: string;
    title: string;
    year: string; // ISO UTC
    posterUrl: string;
}

export default function MovieCard({
    id,
    title = "Movie 1",
    year = new Date().toISOString(),
    posterUrl,
}: MovieCardProps) {
    const router = useRouter();
    const locale = useLocale();

    const handleClick = () => {
        router.push(`/${locale}/movie/${id}/update`);
    };

    return (
        <div
            onClick={handleClick}
            className="
        relative w-full max-w-[282px] aspect-[282/504] 
        rounded-xl overflow-hidden
        transition-all duration-300
        shadow-lg hover:scale-[1.05] hover:shadow-2xl
        group cursor-pointer
      "
        >
            {/* Base background (matches background-300 / #093545) */}
            <div className="absolute inset-0 bg-background-300" />

            {/* Card with glassmorphism + gradient overlay on hover */}
            <div
                className="
          absolute inset-0 flex flex-col
          bg-gradient-to-b from-transparent via-transparent to-black/40 group-hover:to-black/60
          backdrop-blur-[100px] 
          rounded-xl
          transition-all duration-300
        "
            >
                {/* Poster Image */}
                <div className="relative flex-1 mt-2 mx-2 rounded-xl overflow-hidden">
                    <img
                        src={posterUrl}
                        alt={title}
                        className="object-cover h-full w-full"
                        sizes="(max-width: 768px) 50vw, 282px"

                    />
                </div>

                {/* Text content – bottom padding 16px */}
                <div className="px-4 pb-4 pt-3">
                    <h3 className="body-lg font-medium text-white truncate">
                        {title}
                    </h3>
                    <p className="body-sm text-neutral-400 mt-1">
                        {new Date(year).getUTCFullYear()}
                    </p>
                </div>
            </div>
        </div>
    );
}
