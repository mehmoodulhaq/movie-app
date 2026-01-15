'use client';

import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { Upload, X } from 'lucide-react';
import Image from 'next/image';

interface FileUploaderProps {
    onFileChange: (file: File | null) => void;
    error?: string;
    className?: string;
    currentImage?: string; // For edit mode
}

export default function FileUploader({
    onFileChange,
    error,
    className = '',
    currentImage,
}: FileUploaderProps) {
    const [preview, setPreview] = useState<string | null>(currentImage || null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = (file: File | null) => {
        if (!file) {
            setPreview(null);
            onFileChange(null);
            return;
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            onFileChange(null);
            return;
        }

        // Validate file size (10MB max)
        if (file.size > 10 * 1024 * 1024) {
            onFileChange(null);
            return;
        }

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);

        onFileChange(file);
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files && files[0]) {
            handleFile(files[0]);
        }
    };

    const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files[0]) {
            handleFile(files[0]);
        }
    };

    const handleRemove = () => {
        setPreview(null);
        onFileChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className={className}>
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`
          relative
          w-full h-full
          rounded-xl
          border-2 border-dashed
          ${isDragging ? 'border-primary-500 bg-primary-500/10' : 'border-input-300'}
          ${error ? 'border-error-500' : ''}
          ${preview ? 'border-solid border-input-300' : ''}
          transition-all duration-200
          cursor-pointer
          overflow-hidden
          bg-input-300
        `}
            >
                {preview ? (
                    <>
                        <Image
                            src={preview}
                            alt="Preview"
                            fill
                            className="object-cover"
                            unoptimized
                        />
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleRemove();
                            }}
                            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
                        >
                            <X size={20} className="text-white" />
                        </button>
                    </>
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                        <div className="p-4 rounded-full bg-background-400">
                            <Upload size={32} className="text-white" />
                        </div>
                        <div>
                            <p className="text-body-regular text-white mb-1">
                                Drop an image here
                            </p>
                            <p className="text-body-sm text-neutral-400">
                                or click to browse
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {error && (
                <p className="mt-2 text-body-sm text-error-500">{error}</p>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInput}
                className="hidden"
            />
        </div>
    );
}