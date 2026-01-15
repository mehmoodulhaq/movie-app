'use client';

import MovieCard from '@/app/[locale]/(protectedRoutes)/movie/MovieCard';
import LogoutButton from '@/components/LogoutButton';
import CreateMovie from '@/app/[locale]/(protectedRoutes)/movie/create/CreateMovieButton';
import Spinner from '@/components/Spinner';
import { useMovieList } from '@/hooks/useMovieList';
import LocaleSwitcher from '@/components/LocaleSwitcher';

export default function MyMoviesPage() {
    const {
        movies,
        loading,
        currentPage,
        totalPages,
        nextPage,
        prevPage,
        goToPage,
        t
    } = useMovieList();

    return (
        <div className="relative min-h-screen w-full bg-background-300 overflow-hidden">
            {/* Header */}
            <header className="relative z-10 px-6 py-20 sm:px-30 sm:py-30 flex items-center justify-between">
                <CreateMovie />
                <div className="flex items-center gap-4">
                    <LocaleSwitcher />
                    <LogoutButton />
                </div>
            </header>

            {/* Main content */}
            <main className="relative z-10 px-6 sm:px-30 pb-24 md:pb-32">
                {/* Movie grid */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Spinner size="lg" />
                    </div>
                ) : (
                    <div className="
                        grid 
                        grid-cols-2 
                        sm:grid-cols-2 
                        md:grid-cols-3
                        lg:grid-cols-4
                        2xl:grid-cols-5 
                        gap-6
                        ">
                        {movies.map((movie: any) => (
                            <MovieCard
                                key={movie.id}
                                id={movie.id}
                                title={movie.title}
                                year={movie.publishingYear}
                                posterUrl={movie.poster}
                            />
                        ))}
                    </div>
                )}

                {/* Pagination – bottom centered */}
                {totalPages > 1 && (
                    <div className="mt-16 mb-30 flex items-center justify-center gap-6">
                        <button
                            disabled={currentPage === 1}
                            onClick={prevPage}
                            className="
                body-regular font-bold text-white 
                disabled:opacity-40 disabled:cursor-not-allowed
              "
                        >
                            {t('prev')}
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => goToPage(page)}
                                className={`
                                  w-8 h-8 rounded flex items-center justify-center text-white font-bold
                                  ${currentPage === page
                                        ? 'bg-primary-500'
                                        : 'bg-card-300 hover:bg-card-200'}
                                `}
                            >
                                {page}
                            </button>
                        ))}

                        <button
                            disabled={currentPage === totalPages}
                            onClick={nextPage}
                            className="
                body-regular font-bold text-white 
                disabled:opacity-40 disabled:cursor-not-allowed
              "
                        >
                            {t('next')}
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}