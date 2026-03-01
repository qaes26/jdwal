import React, { useState } from 'react';
import { UploadCloud, FileType, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface UploadScheduleProps {
    onFileUpload: (file: File) => void;
    isLoading: boolean;
    error: string | null;
}

export const UploadSchedule: React.FC<UploadScheduleProps> = ({ onFileUpload, isLoading, error }) => {
    const [isDragging, setIsDragging] = useState(false);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragging(true);
        } else if (e.type === 'dragleave') {
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type === 'application/pdf') {
                onFileUpload(file);
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            onFileUpload(e.target.files[0]);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <div
                className={`relative group flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-3xl transition-all duration-300 ease-in-out
          ${isDragging ? 'border-primary bg-primary/10' : 'border-border bg-card/50 hover:bg-card/80 hover:border-primary/50'}
          ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent rounded-3xl pointer-events-none" />

                <input
                    id="dropzone-file"
                    type="file"
                    className="hidden"
                    accept=".pdf"
                    onChange={handleChange}
                    disabled={isLoading}
                />

                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-full cursor-pointer z-10">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="flex flex-col items-center justify-center pt-5 pb-6 text-center space-y-4"
                    >
                        <div className={`p-4 rounded-full bg-background shadow-lg transition-transform duration-300 ${isDragging ? 'scale-110 shadow-primary/20' : 'group-hover:scale-110'}`}>
                            {isLoading ? (
                                <div className="w-8 h-8 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
                            ) : (
                                <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-primary' : 'text-muted-foreground group-hover:text-primary transition-colors'}`} />
                            )}
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                                {isLoading ? 'جاري قراءة الجدول الذكي...' : 'اسحب وافلت ملف الجدول هنا'}
                            </h3>
                            <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                                <FileType className="w-4 h-4" />
                                أو انقر لاختيار ملف PDF
                            </p>
                        </div>
                    </motion.div>
                </label>
            </div>

            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-4 p-4 text-sm text-destructive-foreground bg-destructive/10 border border-destructive/20 rounded-2xl flex items-start gap-3"
                    >
                        <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                        <span className="text-destructive font-medium leading-relaxed">{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
