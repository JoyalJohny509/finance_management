// Utility function — simplified since we no longer use tailwind-merge + clsx
export function cn(...classes: (string | undefined | null | boolean)[]) {
    return classes.filter(Boolean).join(' ')
}
