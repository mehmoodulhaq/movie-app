'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Input from '@/components/Input';
import Button from '@/components/Button';
import FileUploader from '@/components/FileUploader';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { createMovie } from '@/store/slices/movieSlice';

export default function CreateMovieForm() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { loading } = useAppSelector((state) => state.movies);

    const [title, setTitle] = useState('');
    const [year, setYear] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<{ title?: string; year?: string; image?: string }>({});

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!title.trim()) newErrors.title = 'Title is required';
        if (!year.trim()) newErrors.year = 'Publishing year is required';
        else if (!/^\d{4}$/.test(year)) newErrors.year = 'Year must be 4 digits';
        if (!imageFile) newErrors.image = 'Movie poster is required';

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
            const result = await dispatch(createMovie(formData)).unwrap();
            toast.success('Movie created successfully!');
            router.push('/movie');
        } catch (error: any) {
            toast.error(error || 'Failed to create movie');
        }
    };

    const handleCancel = () => {
        router.back();
    };

    return (
        <div className="relative min-h-screen w-full bg-background-300 overflow-hidden">
            <div className="relative z-10 flex h-full flex-col items-center justify-center">
                <div className="w-full px-6 py-20 sm:px-30 sm:py-30">
                    <h1 className="text-h3 sm:text-h2 font-semibold text-white mb-20">
                        Create a new movie
                    </h1>

                    <form
                        onSubmit={handleSubmit}
                        className="
                            grid
                            grid-cols-1
                            sm:grid-cols-[473px_362px]
                            [grid-template-areas:'title-mobile''year-mobile''upload-mobile''buttons-mobile']
                            sm:[grid-template-areas:'upload-desktop_title-desktop''upload-desktop_year-desktop''upload-desktop_buttons-desktop']
                            sm:grid-rows-[1fr_1fr_1fr_9fr_9fr]
                            sm:h-[504px]
                            gap-6
                            sm:gap-x-30
                            sm:gap-y-6
                            mb-20
                        "
                    >


                        {/* Title Input - Right top on desktop */}
                        <div className="[grid-area:title-mobile] sm:[grid-area:title-desktop]">
                            <Input
                                type="text"
                                placeholder="Title"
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
                                placeholder="Publishing year"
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
                                className="w-full h-[372px] sm:w-[473px] sm:h-[504px]"
                            />
                        </div>

                        {/* Action Buttons - Right bottom on desktop */}
                        <div className="[grid-area:buttons-mobile] sm:[grid-area:buttons-desktop] flex flex-row gap-4 pt-2 sm:pt-10">
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={handleCancel}
                                className="border-white/50 text-white hover:bg-white/10 w-full h-[56px] sm:w-[167px]"
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                size="sm"
                                disabled={loading}
                                className="w-full h-[56px] sm:w-[167px]"
                            >
                                {loading ? 'Submitting...' : 'Submit'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
