'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Input from '@/components/Input';
import Button from '@/components/Button';
import FileUploader from '@/components/FileUploader';
import Spinner from '@/components/Spinner';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { fetchMovieById, updateMovie, clearCurrentMovie } from '@/store/slices/movieSlice';
import { useTranslations, useLocale } from 'next-intl';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import LogoutButton from '@/components/LogoutButton';

interface UpdateMovieFormProps {
    movieId: string;
}

export default function UpdateMovieForm({ movieId }: UpdateMovieFormProps) {
    const t = useTranslations('Movies');
    const commonT = useTranslations('Common');
    const locale = useLocale();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { currentMovie, loading } = useAppSelector((state) => state.movies);

    const [title, setTitle] = useState('');
    const [year, setYear] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<{ title?: string; year?: string; image?: string }>({});
    const [isInitialLoading, setIsInitialLoading] = useState(true);

    // Fetch movie data on mount
    useEffect(() => {
        const loadMovie = async () => {
            try {
                await dispatch(fetchMovieById(movieId)).unwrap();
            } catch (error: any) {
                toast.error(error || t('somethingWentWrong'));
                router.push(`/${locale}/movie`);
            } finally {
                setIsInitialLoading(false);
            }
        };

        loadMovie();

        return () => {
            dispatch(clearCurrentMovie());
        };
    }, [movieId, dispatch, router, locale, t]);

    // Populate form when movie data is loaded
    useEffect(() => {
        if (currentMovie) {
            setTitle(currentMovie.title);
            setYear(currentMovie.publishingYear.toString());
        }
    }, [currentMovie]);

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!title.trim()) newErrors.title = t('titleRequired');
        if (!year.trim()) newErrors.year = t('yearRequired');
        else if (!/^\d{4}$/.test(year)) newErrors.year = t('yearMustBe4Digits');

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        const formData = new FormData();
        formData.append('title', title);
        formData.append('publishingYear', year);
        if (imageFile) {
            formData.append('poster', imageFile);
        }

        try {
            await dispatch(updateMovie({ id: movieId, formData })).unwrap();
            // Only show success and navigate if unwrap succeeds
            toast.success(t('movieUpdatedSuccess'));
            // Small delay to ensure toast is visible before navigation
            setTimeout(() => {
                router.push(`/${locale}/movie`);
            }, 100);
        } catch (error: any) {
            // This will catch any errors from the server action
            console.error('Update error:', error);
            toast.error(error || t('failedToUpdateMovie'));
        }
    };

    const handleCancel = () => {
        router.push(`/${locale}/movie`);
    };

    if (isInitialLoading) {
        return (
            <div className="relative min-h-screen w-full bg-background-300 overflow-hidden flex items-center justify-center">
                <Spinner size="lg" />
            </div>
        );
    }

    if (!currentMovie) {
        return null;
    }

    return (
        <div className="relative min-h-screen w-full bg-background-300 overflow-hidden">
            {/* Header */}
            <div className="absolute top-4 right-4 z-50 flex items-center gap-4 sm:top-10 sm:right-10">
                <LocaleSwitcher />
                <LogoutButton />
            </div>
            <div className="relative z-10 flex h-full flex-col items-center justify-center">
                <div className="w-full px-6 py-20 sm:px-30 sm:py-30">
                    <h1 className="text-h3 sm:text-h2 font-semibold text-white mb-20">
                        {t('edit')}
                    </h1>

                    <form
                        onSubmit={handleSubmit}
                        className="
                        grid
                        grid-cols-1
                        sm:grid-cols-[473px_362px]
                        sm:h-[504px]
                        sm:grid-rows-[1fr_1fr_1fr_9fr_9fr]
                        gap-6
                        sm:gap-x-30   
                        sm:gap-y-6
                        [grid-template-areas:'title-mobile''year-mobile''upload-mobile''buttons-mobile']
                        sm:[grid-template-areas:'upload-desktop_title-desktop''upload-desktop_year-desktop''upload-desktop_buttons-desktop']
                        mb-20
                        "
                    >


                        {/* Title Input - Right top on desktop */}
                        <div className="[grid-area:title-mobile] sm:[grid-area:title-desktop]">
                            <Input
                                type="text"
                                placeholder={t('titlePlaceholder')}
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                error={errors.title}
                                fullWidth
                            />
                        </div>

                        {/* Year Input - Right middle on desktop */}
                        <div className="[grid-area:year-mobile] sm:[grid-area:year-desktop]">
                            <Input
                                type="number"
                                placeholder={t('yearPlaceholder')}
                                value={year}
                                onChange={(e) => setYear(e.target.value)}
                                error={errors.year}
                                className="w-full sm:w-[216px]"
                            />
                        </div>

                        {/* File Upload - Left on desktop, top on mobile */}
                        <div className="[grid-area:upload-mobile] sm:[grid-area:upload-desktop]">
                            <FileUploader
                                onFileChange={setImageFile}
                                error={errors.image}
                                currentImage={currentMovie.poster}
                                className="w-full h-[372px] sm:w-[473px] sm:h-[504px]"
                            />
                        </div>

                        {/* Action Buttons - Right bottom on desktop */}
                        <div className="[grid-area:buttons-mobile] sm:[grid-area:buttons-desktop] flex flex-row gap-4 pt-2 sm:pt-10">
                            <Button
                                type="button"
                                variant="ghost"
                                size='sm'
                                onClick={handleCancel}
                                className="border-white/50 text-white hover:bg-white/10 w-full h-[56px] sm:w-[167px]"
                                disabled={loading}
                            >
                                {commonT('cancel')}
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                size='sm'
                                disabled={loading}
                                className="w-full h-[56px] sm:w-[167px]"
                            >
                                {loading ? t('updating') : commonT('submit')}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}