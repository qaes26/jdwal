import { parse as parseDate, format, isAfter, isBefore, isEqual, differenceInSeconds } from 'date-fns';
import { ar } from 'date-fns/locale';

export const DAYS_ARABIC = [
    'الأحد',
    'الإثنين',
    'الثلاثاء',
    'الأربعاء',
    'الخميس',
    'الجمعة',
    'السبت'
];

export const normalizeDay = (dayStr: string): string => {
    // Try to match variations of Arabic days
    const normalized = dayStr.replace(/ا/g, 'ا').replace(/أ/g, 'ا').replace(/إ/g, 'ا').trim();
    const index = DAYS_ARABIC.findIndex(d => d.replace(/أ/g, 'ا').replace(/إ/g, 'ا').includes(normalized) || normalized.includes(d.replace(/أ/g, 'ا').replace(/إ/g, 'ا')));
    return index !== -1 ? DAYS_ARABIC[index] : dayStr;
};

export const parseTime = (timeStr: string): Date => {
    const now = new Date();
    try {
        // Try format like 14:30
        return parseDate(timeStr, 'HH:mm', now);
    } catch (e) {
        console.warn(`Could not parse time: ${timeStr}`);
        return now;
    }
};
