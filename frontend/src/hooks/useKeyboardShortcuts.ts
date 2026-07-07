import { useEffect } from 'react';

export interface ShortcutDef {
  keys: string; // e.g. 'ctrl+shift+s' or '?'
  handler: () => void;
  description: string;
}

function normalizeCombo(e: KeyboardEvent): string {
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('ctrl');
  if (e.shiftKey) parts.push('shift');
  if (e.altKey) parts.push('alt');
  parts.push(e.key.toLowerCase());
  return parts.join('+');
}

/**
 * Registers global keyboard shortcuts. Ignores keystrokes while the user is
 * typing in an input/textarea, except for shortcuts explicitly marked to
 * still fire (none currently) — this avoids hijacking normal typing.
 */
export function useKeyboardShortcuts(shortcuts: ShortcutDef[]): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      const combo = normalizeCombo(e);
      const match = shortcuts.find((s) => s.keys === combo);
      if (!match) return;

      // Allow modifier-based shortcuts even while typing (e.g. Ctrl+Shift+X),
      // but block bare single-key shortcuts (like '?') while typing.
      const hasModifier = combo.includes('ctrl') || combo.includes('alt');
      if (isTyping && !hasModifier) return;

      e.preventDefault();
      match.handler();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}
