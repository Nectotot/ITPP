import { Computer } from '../types';
import { INITIAL_COMPUTERS } from '../data/mockComputers';

const STORAGE_KEY = 'uchet-pk-computers-v1';

export function loadComputers(): Computer[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_COMPUTERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_COMPUTERS;
    }
    return parsed as Computer[];
  } catch {
    return INITIAL_COMPUTERS;
  }
}

export function saveComputers(computers: Computer[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(computers));
    return true;
  } catch {
    return false;
  }
}

export function resetStoredComputers(): Computer[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  return INITIAL_COMPUTERS;
}
