// Opens the global medicine search from anywhere (header buttons, keyboard shortcut).
const listeners = new Set<() => void>();
export const openSearch = () => listeners.forEach((l) => l());
export const onOpenSearch = (l: () => void) => {
    listeners.add(l);
    return () => {
        listeners.delete(l);
    };
};
