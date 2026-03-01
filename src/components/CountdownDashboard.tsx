import React, { useState, useEffect } from 'react';
import { Schedule, ScheduleItem } from '../types/schedule';
import { DAYS_ARABIC, normalizeDay, parseTime } from '../lib/date-utils';
import { differenceInSeconds, isBefore, isAfter, format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Calendar, CheckCircle2, PlayCircle, AlertCircle, Coffee } from 'lucide-react';

interface CountdownDashboardProps {
    schedule: Schedule;
    onClear: () => void;
}

export const CountdownDashboard: React.FC<CountdownDashboardProps> = ({ schedule, onClear }) => {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        // Update every second to keep timer precise
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Determine current day (Arabic name)
    const currentDayName = format(now, 'EEEE', { locale: ar });
    const normalizedCurrentDay = normalizeDay(currentDayName);

    // Find today's lectures
    const todayLectures = schedule
        .filter(item => normalizeDay(item.day) === normalizedCurrentDay)
        .map(item => ({
            ...item,
            start: parseTime(item.startTime),
            end: parseTime(item.endTime),
        }))
        // Sort by start time relative to today
        .sort((a, b) => a.start.getTime() - b.start.getTime());

    // Determine current state
    let currentLecture: any = null;
    let nextLecture: any = null;

    if (todayLectures.length > 0) {
        for (const lecture of todayLectures) {
            if (isBefore(now, lecture.end) && isAfter(now, lecture.start)) {
                currentLecture = lecture;
                break;
            }
            if (isBefore(now, lecture.start)) {
                nextLecture = lecture;
                break;
            }
        }
    }

    // Formatting helper
    const formatTimeRemaining = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;

        if (h > 0) return `${h}س ${m}د ${s}ث`;
        if (m > 0) return `${m}د ${s}ث`;
        return `${s}ث`;
    };

    const renderContent = () => {
        if (todayLectures.length === 0) {
            return (
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center justify-center py-16 space-y-6"
                >
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl" />
                        <Coffee className="w-24 h-24 text-primary relative z-10 drop-shadow-lg" />
                    </div>
                    <h2 className="text-4xl font-extrabold tracking-tight text-center bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/50">
                        اليوم عطلة
                    </h2>
                    <p className="text-lg text-muted-foreground text-center max-w-sm">
                        استمتع بيومك! لا توجد محاضرات وجاهية مبرمجة لليوم في جدولك الذكي.
                    </p>
                </motion.div>
            );
        }

        if (currentLecture) {
            const remainingSecs = Math.max(0, differenceInSeconds(currentLecture.end, now));
            return (
                <motion.div
                    key="current"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-background p-8 shadow-2xl shadow-primary/5"
                >
                    <div className="absolute top-0 right-0 p-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-foreground animate-pulse">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-foreground opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-foreground"></span>
                            </span>
                            محاضرة جارية الآن
                        </span>
                    </div>

                    <div className="space-y-8 mt-4">
                        <div>
                            <h3 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-l from-foreground to-primary">
                                {currentLecture.subject}
                            </h3>
                            <div className="flex items-center gap-4 mt-3 text-muted-foreground">
                                <span className="flex items-center gap-1.5 text-sm font-medium">
                                    <Clock className="w-4 h-4" />
                                    {currentLecture.startTime} - {currentLecture.endTime}
                                </span>
                                <span className="flex items-center gap-1.5 text-sm font-medium">
                                    <Calendar className="w-4 h-4" />
                                    {currentLecture.day}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center p-8 bg-background/50 rounded-2xl border border-border/50 backdrop-blur-sm">
                            <span className="text-sm font-medium tracking-wider text-muted-foreground mb-4 uppercase">
                                الوقت المتبقي لانتهاء المحاضرة
                            </span>
                            <div className="text-6xl font-black tabular-nums tracking-tighter text-foreground drop-shadow-sm">
                                {formatTimeRemaining(remainingSecs)}
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-primary"
                                initial={{ width: '0%' }}
                                animate={{
                                    width: `${100 - (remainingSecs / differenceInSeconds(currentLecture.end, currentLecture.start)) * 100}%`
                                }}
                                transition={{ ease: "linear", duration: 1 }}
                            />
                        </div>
                    </div>
                </motion.div>
            );
        }

        if (nextLecture) {
            const remainingSecs = Math.max(0, differenceInSeconds(nextLecture.start, now));
            return (
                <motion.div
                    key="next"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative rounded-3xl border border-border bg-card p-8 shadow-xl"
                >
                    <div className="absolute top-0 right-0 p-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-secondary text-secondary-foreground border border-border">
                            <PlayCircle className="w-3 h-3" />
                            المحاضرة القادمة
                        </span>
                    </div>

                    <div className="space-y-8 mt-4">
                        <div>
                            <h3 className="text-2xl font-bold text-foreground">
                                {nextLecture.subject}
                            </h3>
                            <div className="flex items-center gap-4 mt-3 text-muted-foreground">
                                <span className="flex items-center gap-1.5 text-sm font-medium">
                                    <Clock className="w-4 h-4" />
                                    {nextLecture.startTime} - {nextLecture.endTime}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center p-8 rounded-2xl bg-gradient-to-b from-muted/50 to-transparent border border-border/50">
                            <span className="text-sm font-medium tracking-wider text-muted-foreground mb-4">
                                تبدأ خلال
                            </span>
                            <div className="text-7xl font-black tabular-nums tracking-tighter text-foreground">
                                {formatTimeRemaining(remainingSecs)}
                            </div>
                        </div>
                    </div>
                </motion.div>
            );
        }

        // All lectures finished today
        return (
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center justify-center py-16 space-y-6"
            >
                <div className="p-4 rounded-full bg-green-500/10 text-green-500 mb-2">
                    <CheckCircle2 className="w-16 h-16" />
                </div>
                <h2 className="text-3xl font-extrabold tracking-tight text-center">
                    انتهت محاضرات اليوم
                </h2>
                <p className="text-lg text-muted-foreground text-center">
                    عمل رائع! لقد أنهيت جميع محاضراتك المجدولة لهذا اليوم.
                </p>
            </motion.div>
        );
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6">
            <AnimatePresence mode="wait">
                {renderContent()}
            </AnimatePresence>

            <div className="flex justify-center pt-8 border-t border-border border-dashed">
                <button
                    onClick={onClear}
                    className="text-sm text-muted-foreground hover:text-destructive transition-colors flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-destructive/10"
                >
                    <AlertCircle className="w-4 h-4" />
                    مسح وتحديث الجدول
                </button>
            </div>
        </div>
    );
};
