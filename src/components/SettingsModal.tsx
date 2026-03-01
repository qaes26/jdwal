import React, { useState } from 'react';
import { X, KeySquare, Save, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    apiKeys: string[];
    onSaveKeys: (keys: string[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, apiKeys, onSaveKeys }) => {
    const [localKeys, setLocalKeys] = useState<string[]>(
        apiKeys.length === 5 ? apiKeys : [...apiKeys, ...Array(5 - apiKeys.length).fill('')]
    );
    const [isSaved, setIsSaved] = useState(false);

    const handleKeyChange = (index: number, value: string) => {
        const newKeys = [...localKeys];
        newKeys[index] = value;
        setLocalKeys(newKeys);
        setIsSaved(false);
    };

    const handleSave = () => {
        onSaveKeys(localKeys);
        setIsSaved(true);
        setTimeout(() => {
            setIsSaved(false);
            onClose();
        }, 1500);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <React.Fragment>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md"
                    >
                        <div className="bg-card border border-border shadow-2xl rounded-3xl overflow-hidden m-4">
                            <div className="px-6 py-5 border-b border-border flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-primary/10 text-primary">
                                        <KeySquare className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl font-bold">إعدادات مفاتيح Google Gemini</h2>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    أدخل حتى 5 مفاتيح API لخدمة Gemini. سيقوم النظام بتجربتها بالترتيب لضمان عمل التطبيق دائماً في حال نفاذ الرصيد المجاني.
                                </p>

                                <div className="space-y-4">
                                    {localKeys.map((key, index) => (
                                        <div key={index} className="relative">
                                            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-muted-foreground/50">
                                                <span className="text-xs font-bold font-mono">#{index + 1}</span>
                                            </div>
                                            <input
                                                type="password"
                                                value={key}
                                                onChange={(e) => handleKeyChange(index, e.target.value)}
                                                placeholder={`مفتاح الذكاء الاصطناعي ${index + 1}`}
                                                className="w-full h-12 pl-4 pr-10 rounded-xl border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent transition-all"
                                                dir="ltr"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="px-6 py-5 bg-muted/30 border-t border-border flex justify-end gap-3">
                                <button
                                    onClick={onClose}
                                    className="px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-muted transition-colors"
                                >
                                    إلغاء
                                </button>
                                <button
                                    onClick={handleSave}
                                    className={`relative flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium text-primary-foreground shadow-lg transition-all ${isSaved ? 'bg-green-500 hover:bg-green-600 shadow-green-500/25' : 'bg-primary hover:bg-primary/90 shadow-primary/25'}`}
                                >
                                    {isSaved ? (
                                        <>
                                            <Check className="w-4 h-4" />
                                            تم الحفظ
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            حفظ المفاتيح
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </React.Fragment>
            )}
        </AnimatePresence>
    );
};
