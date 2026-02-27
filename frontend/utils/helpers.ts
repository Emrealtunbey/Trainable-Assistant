export const generateId = (): string => Math.random().toString(36).slice(2);

export const formatTime = (date: Date): string =>
  date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });