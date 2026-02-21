import type { HistoryItem } from '../types';

const STORAGE_KEY = 'address_history';
const MAX_HISTORY = 50;

export function getHistory(): HistoryItem[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function saveHistory(item: HistoryItem): void {
    const history = getHistory();
    // Remove duplicate if exists (same original address)
    const filtered = history.filter(h => h.originalAddress !== item.originalAddress);
    const updated = [item, ...filtered].slice(0, MAX_HISTORY);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function deleteHistory(id: string): void {
    const history = getHistory().filter(h => h.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function clearHistory(): void {
    localStorage.removeItem(STORAGE_KEY);
}

export function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
