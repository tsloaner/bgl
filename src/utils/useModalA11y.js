import { useEffect, useRef } from 'react';

// Shared modal behavior: Escape to close, body scroll lock,
// initial focus inside the dialog, focus restored on close.
export function useModalA11y(onClose) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const previouslyFocused = document.activeElement;

        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKeyDown);

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const focusTarget = dialogRef.current?.querySelector('[data-autofocus]') || dialogRef.current;
        focusTarget?.focus({ preventScroll: true });

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = prevOverflow;
            if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus({ preventScroll: true });
        };
    }, [onClose]);

    return dialogRef;
}
