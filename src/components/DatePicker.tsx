'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Calendar } from 'lucide-react';

export type DatePickerMode = 'year' | 'month-year' | 'date' | 'datetime';

interface DatePickerProps {
    value?: string; // ISO UTC string
    onChange: (value: string) => void;
    mode?: DatePickerMode;
    placeholder?: string;
    error?: string;
    className?: string;
    disabled?: boolean;
}

const DatePicker: React.FC<DatePickerProps> = ({
    value,
    onChange,
    mode = 'year',
    placeholder = 'Select date',
    error,
    className,
    disabled = false,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Parse value to local date
    const localDate = value ? new Date(value) : null;
    const currentYear = new Date().getFullYear();
    const [viewDate, setViewDate] = useState(localDate || new Date());

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectYear = (year: number) => {
        const newDate = new Date(localDate || new Date());
        newDate.setFullYear(year);

        if (mode === 'year') {
            onChange(newDate.toISOString());
            setIsOpen(false);
        } else {
            setViewDate(newDate);
            // transition to month view if needed
        }
    };

    const renderYearPicker = () => {
        const years = [];
        const startYear = currentYear - 100;
        const endYear = currentYear + 10;
        for (let y = endYear; y >= startYear; y--) {
            years.push(y);
        }

        return (
            <div className="grid grid-cols-4 gap-2 p-4 h-[200px] overflow-y-auto custom-scrollbar bg-input-400 rounded-[10px] border border-white/10 shadow-xl">
                {years.map((y) => (
                    <button
                        key={y}
                        type="button"
                        onClick={() => handleSelectYear(y)}
                        className={cn(
                            "py-2 text-body-sm rounded-[8px] transition-colors",
                            localDate?.getFullYear() === y
                                ? "bg-primary-500 text-white"
                                : "text-white hover:bg-white/10"
                        )}
                    >
                        {y}
                    </button>
                ))}
            </div>
        );
    };

    return (
        <div className={cn("relative", className)} ref={containerRef}>
            <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={cn(
                    "flex items-center justify-between w-full h-[45px] px-4 py-3 rounded-[10px] cursor-pointer transition-all",
                    "font-body text-[14px] leading-[24px]",
                    "bg-input-400 text-white border-0",
                    error ? "focus-within:shadow-[0_0_0_2px_#EB5757]" : "focus-within:shadow-[0_0_0_2px_#2BD17E]",
                    disabled && "opacity-50 cursor-not-allowed",
                    isOpen && "shadow-[0_0_0_2px_#2BD17E]"
                )}
            >
                <span className={cn(!value && "text-white/60")}>
                    {localDate ? (mode === 'year' ? localDate.getFullYear() : localDate.toLocaleDateString()) : placeholder}
                </span>
                <Calendar className="w-[18px] h-[18px] text-white/60" />
            </div>

            {error && (
                <p className="text-[12px] absolute top-full mt-[6px] left-0 font-normal leading-[16px] text-error-500">
                    {error}
                </p>
            )}

            {isOpen && (
                <div className="absolute z-[100] mt-2 w-full min-w-[280px]">
                    {mode === 'year' && renderYearPicker()}
                    {/* Add other modes as needed */}
                </div>
            )}
        </div>
    );
};

export default DatePicker;
