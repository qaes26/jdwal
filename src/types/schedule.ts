export interface ScheduleItem {
    day: string;
    subject: string;
    startTime: string; // HH:mm format
    endTime: string;   // HH:mm format
}

export type Schedule = ScheduleItem[];
