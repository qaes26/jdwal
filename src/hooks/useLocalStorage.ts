import { useState, useCallback } from 'react';

// Using localStorage for cross-session persistence
const LOCAL_STORAGE_KEY_PREFIX = 'university_schedule_';

export function useLocalStorage<T>(key: string, initialValue: T) {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.warn(`Error reading localStorage key "${LOCAL_STORAGE_KEY_PREFIX + key}":`, error);
            return initialValue;
        }
    });

    const setValue = useCallback((value: T | ((val: T) => T)) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            if (typeof window !== 'undefined') {
                window.localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + key, JSON.stringify(valueToStore));
            }
        } catch (error) {
            console.warn(`Error setting localStorage key "${LOCAL_STORAGE_KEY_PREFIX + key}":`, error);
        }
    }, [key, storedValue]);

    return [storedValue, setValue] as const;
}
