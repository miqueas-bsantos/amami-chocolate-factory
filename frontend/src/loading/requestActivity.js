import { useSyncExternalStore } from "react";


let activeRequestCount = 0;
const listeners = new Set();


function emitChange() {
  listeners.forEach((listener) => listener());
}


export function beginApiRequest() {
  activeRequestCount += 1;
  emitChange();
}


export function endApiRequest() {
  activeRequestCount = Math.max(0, activeRequestCount - 1);
  emitChange();
}


export async function trackApiRequest(operation) {
  beginApiRequest();
  try {
    return await operation();
  } finally {
    endApiRequest();
  }
}


function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}


function getSnapshot() {
  return activeRequestCount;
}


export function useApiRequestCount() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
