import { GoogleGenAI } from '@google/genai';
import { Schedule } from '../types/schedule';

const SYSTEM_PROMPT = `
You are a specialized university schedule parser. You will receive a PDF document containing a university student's schedule.
Your task is to extract the schedule and STRICTLY return ONLY a JSON array, representing the classes, and NOTHING ELSE.
DO NOT wrap the response in markdown blocks like \`\`\`json. Return the raw string of the JSON array.

The JSON should be an array of objects. Each object must exactly match this structure:
{
  "day": "string", // Match EXACTLY one of: "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"
  "subject": "string", // Name of the course
  "startTime": "string", // "HH:mm" 24-hour format
  "endTime": "string"    // "HH:mm" 24-hour format
}

Example Output:
[
  {
    "day": "الأحد",
    "subject": "مقدمة في علوم الحاسوب",
    "startTime": "08:00",
    "endTime": "09:30"
  },
  {
    "day": "الإثنين",
    "subject": "الرياضيات المتقطعة",
    "startTime": "10:00",
    "endTime": "11:00"
  }
]
`;

export class GeminiAPIError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'GeminiAPIError';
    }
}

/**
 * Attempts to parse the schedule using up to 5 provided API keys sequentially.
 */
export const parseScheduleFromPDF = async (
    base64PdfData: string,
    apiKeys: string[]
): Promise<Schedule> => {
    const validKeys = apiKeys.filter(k => k && k.trim() !== '');

    if (validKeys.length === 0) {
        throw new GeminiAPIError("No API keys provided. Please set at least one key in the settings.");
    }

    const errors: string[] = [];

    for (let i = 0; i < validKeys.length; i++) {
        const key = validKeys[i];
        try {
            console.log(`[Gemini] Attempting parse with Key #${i + 1}...`);

            const ai = new GoogleGenAI({ apiKey: key });

            // We need to use the newer gemini-2.5-flash for docs, or fallback to models/gemini-1.5-flash
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [
                    {
                        role: 'user', parts: [
                            { text: SYSTEM_PROMPT },
                            {
                                inlineData: {
                                    mimeType: 'application/pdf',
                                    data: base64PdfData
                                }
                            }
                        ]
                    }
                ]
            });

            const text = response.text || '';
            console.log(`[Gemini] Received response from Key #${i + 1}`);

            // Attempt to clean and parse the response
            let cleanedText = text.trim();
            if (cleanedText.startsWith('```json')) cleanedText = cleanedText.substring(7);
            if (cleanedText.startsWith('```')) cleanedText = cleanedText.substring(3);
            if (cleanedText.endsWith('```')) cleanedText = cleanedText.substring(0, cleanedText.length - 3);

            const parsed = JSON.parse(cleanedText) as Schedule;

            if (!Array.isArray(parsed)) {
                throw new Error("Response was not a JSON array");
            }

            // Basic validation
            for (const item of parsed) {
                if (!item.day || !item.subject || !item.startTime || !item.endTime) {
                    throw new Error("Missing required fields in schedule item");
                }
            }

            return parsed;

        } catch (e: any) {
            console.warn(`[Gemini] Key #${i + 1} failed:`, e?.message);
            errors.push(`Key #${i + 1} error: ${e?.message}`);
            // Continue to next key
        }
    }

    // If all keys failed
    console.error('[Gemini] All provided API keys failed.');
    throw new GeminiAPIError(`Failed to parse schedule. Errors:\n${errors.join('\n')}`);
};

/**
 * Helper to convert File to Base64
 */
export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            let base64 = reader.result as string;
            // Remove data URL prefix like "data:application/pdf;base64,"
            base64 = base64.split(',')[1];
            resolve(base64);
        };
        reader.onerror = error => reject(error);
    });
};
