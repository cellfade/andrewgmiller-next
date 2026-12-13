"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

const storageKey = "agm-appearance-v1";
const changed = "agm-appearance-change";
type Appearance = "system" | "light" | "dark";

function choice(): Appearance {
  const saved = document.documentElement.dataset.theme;
  return saved === "light" || saved === "dark" ? saved : "system";
}

function subscribe(change: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === storageKey) {
      apply(event.newValue);
      change();
    }
  }
  window.addEventListener(changed, change);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(changed, change);
    window.removeEventListener("storage", onStorage);
  };
}

function apply(value: string | null) {
  const root = document.documentElement;
  if (value === "light" || value === "dark") root.dataset.theme = value;
  else delete root.dataset.theme;
}

function setChoice(value: string) {
  apply(value);
  try {
    if (value === "light" || value === "dark") localStorage.setItem(storageKey, value);
    else localStorage.removeItem(storageKey);
  } catch {
    // The user's choice still applies in this tab if storage is unavailable.
  }
  window.dispatchEvent(new Event(changed));
}

export function ThemeControl() {
  const selected = useSyncExternalStore(subscribe, choice, () => "system");
  return (
    <label className="theme-control" title="Appearance">
      <Monitor aria-hidden="true" className="theme-icon theme-icon-system" />
      <Sun aria-hidden="true" className="theme-icon theme-icon-light" />
      <Moon aria-hidden="true" className="theme-icon theme-icon-dark" />
      <select aria-label="Appearance" value={selected} className="theme-select"
        onChange={(event) => setChoice(event.currentTarget.value)}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
