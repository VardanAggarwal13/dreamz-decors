import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Open dialogs, newest last: only the top one reacts to the keyboard.
const stack = [];

/**
 * Keyboard behaviour for a pop-up: Escape closes it, Tab stays inside it, and
 * focus returns to where it was. Put the returned ref on the panel, together
 * with role="dialog", aria-modal="true" and tabIndex={-1}.
 */
export default function useDialog(open, onClose) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const me = {};
    stack.push(me);
    const opener = document.activeElement;
    ref.current?.focus({ preventScroll: true });

    const onKey = (e) => {
      const panel = ref.current;
      if (stack[stack.length - 1] !== me || !panel) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        close.current?.();
      } else if (e.key === 'Tab') {
        const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        const first = items[0];
        const last = items[items.length - 1];
        const at = document.activeElement;
        const outside = !panel.contains(at) || at === panel;
        if (!first) e.preventDefault();
        else if (e.shiftKey && (outside || at === first)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (at === last || !panel.contains(at))) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.splice(stack.indexOf(me), 1);
      opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return ref;
}
