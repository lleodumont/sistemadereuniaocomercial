import { Framework, Objection, ScheduledRoom } from '@/types/sales';
import { INITIAL_FRAMEWORKS, INITIAL_OBJECTIONS, generateSampleRooms } from './initial-data';

const STORAGE_KEYS = {
  ROOMS: 'salesmeet_rooms_v1',
  FRAMEWORKS: 'salesmeet_frameworks_v1',
  OBJECTIONS: 'salesmeet_objections_v1',
};

const isBrowser = typeof window !== 'undefined';

function notifyStorageChange(key: string) {
  if (isBrowser) {
    window.dispatchEvent(new CustomEvent('salesmeet-storage-update', { detail: { key } }));
  }
}

// ----------------------------------------------------
// Scheduled Rooms
// ----------------------------------------------------
export function getRooms(): ScheduledRoom[] {
  if (!isBrowser) {
    return generateSampleRooms();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ROOMS);
    if (!raw) {
      const initial = generateSampleRooms();
      localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as ScheduledRoom[];
  } catch (err) {
    console.error('Error reading rooms from storage:', err);
    return generateSampleRooms();
  }
}

export const getScheduledRooms = getRooms;

export function getRoomById(id: string): ScheduledRoom | undefined {
  const rooms = getRooms();
  return rooms.find((r) => r.id === id);
}

export const getScheduledRoomById = getRoomById;

export function saveRoom(room: ScheduledRoom): ScheduledRoom {
  const rooms = getRooms();
  const index = rooms.findIndex((r) => r.id === room.id);
  let updated: ScheduledRoom[];

  if (index >= 0) {
    updated = [...rooms];
    updated[index] = room;
  } else {
    updated = [room, ...rooms];
  }

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(updated));
    notifyStorageChange(STORAGE_KEYS.ROOMS);
  }

  return room;
}

export const saveScheduledRoom = saveRoom;

export function updateRoom(id: string, updates: Partial<ScheduledRoom>): ScheduledRoom | null {
  const rooms = getRooms();
  const index = rooms.findIndex((r) => r.id === id);
  if (index === -1) return null;

  const updatedRoom = { ...rooms[index], ...updates };
  const updatedRooms = [...rooms];
  updatedRooms[index] = updatedRoom;

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(updatedRooms));
    notifyStorageChange(STORAGE_KEYS.ROOMS);
  }

  return updatedRoom;
}

export function deleteRoom(id: string): boolean {
  const rooms = getRooms();
  const filtered = rooms.filter((r) => r.id !== id);
  if (filtered.length === rooms.length) return false;

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(filtered));
    notifyStorageChange(STORAGE_KEYS.ROOMS);
  }

  return true;
}

export const deleteScheduledRoom = deleteRoom;

// ----------------------------------------------------
// Frameworks
// ----------------------------------------------------
export function getFrameworks(): Framework[] {
  if (!isBrowser) {
    return INITIAL_FRAMEWORKS;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FRAMEWORKS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.FRAMEWORKS, JSON.stringify(INITIAL_FRAMEWORKS));
      return INITIAL_FRAMEWORKS;
    }
    return JSON.parse(raw) as Framework[];
  } catch (err) {
    console.error('Error reading frameworks from storage:', err);
    return INITIAL_FRAMEWORKS;
  }
}

export const getStoredFrameworks = getFrameworks;

export function getFrameworkById(id: string): Framework | undefined {
  const frameworks = getFrameworks();
  return frameworks.find((f) => f.id === id) || frameworks[0];
}

export function saveFramework(framework: Framework): Framework {
  const frameworks = getFrameworks();
  const index = frameworks.findIndex((f) => f.id === framework.id);
  let updated: Framework[];

  if (index >= 0) {
    updated = [...frameworks];
    updated[index] = framework;
  } else {
    updated = [...frameworks, framework];
  }

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.FRAMEWORKS, JSON.stringify(updated));
    notifyStorageChange(STORAGE_KEYS.FRAMEWORKS);
  }

  return framework;
}

export function saveSingleFramework(framework: Framework): Framework[] {
  const frameworks = getFrameworks();
  const index = frameworks.findIndex((f) => f.id === framework.id);
  let updated: Framework[];

  if (index >= 0) {
    updated = [...frameworks];
    updated[index] = framework;
  } else {
    updated = [...frameworks, framework];
  }

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.FRAMEWORKS, JSON.stringify(updated));
    notifyStorageChange(STORAGE_KEYS.FRAMEWORKS);
  }

  return updated;
}

export function deleteStoredFramework(id: string): Framework[] {
  const frameworks = getFrameworks();
  const filtered = frameworks.filter((f) => f.id !== id);

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.FRAMEWORKS, JSON.stringify(filtered));
    notifyStorageChange(STORAGE_KEYS.FRAMEWORKS);
  }

  return filtered;
}

export function resetFrameworksToDefaults(): Framework[] {
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.FRAMEWORKS, JSON.stringify(INITIAL_FRAMEWORKS));
    notifyStorageChange(STORAGE_KEYS.FRAMEWORKS);
  }
  return INITIAL_FRAMEWORKS;
}

// ----------------------------------------------------
// Objections Matrix
// ----------------------------------------------------
export function getObjections(): Objection[] {
  if (!isBrowser) {
    return INITIAL_OBJECTIONS;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OBJECTIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.OBJECTIONS, JSON.stringify(INITIAL_OBJECTIONS));
      return INITIAL_OBJECTIONS;
    }
    return JSON.parse(raw) as Objection[];
  } catch (err) {
    console.error('Error reading objections from storage:', err);
    return INITIAL_OBJECTIONS;
  }
}

export const getStoredObjections = getObjections;

export function getObjectionById(id: string): Objection | undefined {
  const objections = getObjections();
  return objections.find((o) => o.id === id);
}

export function saveObjection(objection: Objection): Objection {
  const objections = getObjections();
  const index = objections.findIndex((o) => o.id === objection.id);
  let updated: Objection[];

  if (index >= 0) {
    updated = [...objections];
    updated[index] = objection;
  } else {
    updated = [...objections, objection];
  }

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.OBJECTIONS, JSON.stringify(updated));
    notifyStorageChange(STORAGE_KEYS.OBJECTIONS);
  }

  return objection;
}

export function saveSingleObjection(objection: Objection): Objection[] {
  const objections = getObjections();
  const index = objections.findIndex((o) => o.id === objection.id);
  let updated: Objection[];

  if (index >= 0) {
    updated = [...objections];
    updated[index] = objection;
  } else {
    updated = [...objections, objection];
  }

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.OBJECTIONS, JSON.stringify(updated));
    notifyStorageChange(STORAGE_KEYS.OBJECTIONS);
  }

  return updated;
}

export function deleteStoredObjection(id: string): Objection[] {
  const objections = getObjections();
  const filtered = objections.filter((o) => o.id !== id);

  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.OBJECTIONS, JSON.stringify(filtered));
    notifyStorageChange(STORAGE_KEYS.OBJECTIONS);
  }

  return filtered;
}

export function resetObjectionsToDefaults(): Objection[] {
  if (isBrowser) {
    localStorage.setItem(STORAGE_KEYS.OBJECTIONS, JSON.stringify(INITIAL_OBJECTIONS));
    notifyStorageChange(STORAGE_KEYS.OBJECTIONS);
  }
  return INITIAL_OBJECTIONS;
}

export interface MatchResult {
  objection: Objection;
  matchedTrigger: string;
  score: number;
}

export function detectObjectionsFromText(
  text: string,
  objectionsList?: Objection[]
): MatchResult[] {
  if (!text || text.trim().length === 0) return [];
  const list = objectionsList || getObjections();
  const lower = text.toLowerCase();
  const results: MatchResult[] = [];

  for (const obj of list) {
    for (const trigger of obj.triggers) {
      const trigLower = trigger.toLowerCase();
      if (lower.includes(trigLower)) {
        // Simple score calculation based on trigger length or match accuracy
        const score = Math.min(99, Math.max(75, Math.round((trigLower.length / lower.length) * 100) + 70));
        results.push({ objection: obj, matchedTrigger: trigger, score });
        break; // Match first trigger per objection
      }
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

// ----------------------------------------------------
// Global Reset
// ----------------------------------------------------
export function resetAllData(): void {
  if (isBrowser) {
    const sampleRooms = generateSampleRooms();
    localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(sampleRooms));
    localStorage.setItem(STORAGE_KEYS.FRAMEWORKS, JSON.stringify(INITIAL_FRAMEWORKS));
    localStorage.setItem(STORAGE_KEYS.OBJECTIONS, JSON.stringify(INITIAL_OBJECTIONS));
    notifyStorageChange(STORAGE_KEYS.ROOMS);
    notifyStorageChange(STORAGE_KEYS.FRAMEWORKS);
    notifyStorageChange(STORAGE_KEYS.OBJECTIONS);
  }
}
