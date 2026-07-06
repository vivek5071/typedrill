import { exportLearnerState, importLearnerState } from "./export";

// Talks to the dev server's /__progress endpoint (see vite.config.ts). Every
// call fails soft: with no endpoint (offline, or a static production build) the
// app keeps working from IndexedDB, preserving local-first operation.
const ENDPOINT = "/__progress";

async function readDisk(): Promise<string | null> {
  try {
    const res = await fetch(ENDPOINT);
    if (!res.ok) return null;
    const text = await res.text();
    return text.trim().length > 0 ? text : null;
  } catch {
    return null;
  }
}

async function writeDisk(json: string): Promise<void> {
  try {
    await fetch(ENDPOINT, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: json,
    });
  } catch {
    // No endpoint: IndexedDB still holds the data.
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;

// Debounced: coalesce a burst of writes (e.g. finishing a step) into one PUT.
export function scheduleDiskSync(): void {
  clearTimeout(timer);
  timer = setTimeout(() => {
    void exportLearnerState().then(writeDisk);
  }, 400);
}

// On startup the disk file is the source of truth. If it has data, hydrate
// IndexedDB from it so a fresh origin (new port) picks up prior progress. If
// the file is empty but IndexedDB already holds data, push that up so existing
// progress is migrated to disk on first run with this feature.
export async function hydrateFromDisk(): Promise<void> {
  const snapshot = await readDisk();
  if (snapshot) {
    try {
      await importLearnerState(snapshot);
      return;
    } catch {
      // Corrupt file: fall back to whatever IndexedDB has.
    }
  }
  await writeDisk(await exportLearnerState());
}
