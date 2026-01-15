'use client';

import Input from '@/components/Input';
import Button from '@/components/Button';
import FileUploader from '@/components/FileUploader';
import Spinner from '@/components/Spinner';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import LogoutButton from '@/components/LogoutButton';
import DatePicker from '@/components/DatePicker';
import { useMovieForm } from '@/hooks/useMovieForm';

interface UpdateMovieFormProps {
    movieId: string;
}

export default function UpdateMovieForm({ movieId }: UpdateMovieFormProps) {
    const {
        title,
        year,
        errors,
        loading,
        isInitialLoading,
        currentMovie,
        setTitle,
        setYear,
        setImageFile,
        handleSubmit,
        handleCancel,
        t,
        commonT
    } = useMovieForm(movieId);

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
                        {/* Title Input */}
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

                        {/* Year Input */}
                        <div className="[grid-area:year-mobile] sm:[grid-area:year-desktop]">
                            <DatePicker
                                mode="year"
                                placeholder={t('yearPlaceholder')}
                                value={year}
                                onChange={setYear}
                                error={errors.year}
                                className="w-full sm:w-[216px]"
                            />
                        </div>

                        {/* File Upload */}
                        <div className="[grid-area:upload-mobile] sm:[grid-area:upload-desktop]">
                            <FileUploader
                                onFileChange={setImageFile}
                                error={errors.image}
                                currentImage={currentMovie.poster}
                                className="w-full h-[372px] sm:w-[473px] sm:h-[504px]"
                            />
                        </div>

                        {/* Action Buttons */}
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
                                isLoading={loading}
                                loadingText={t('updating')}
                            >
                                {commonT('submit')}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}