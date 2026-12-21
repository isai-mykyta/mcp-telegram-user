export const toUnixSeconds = (iso?: string): number | undefined => iso ? Math.floor(new Date(iso).getTime() / 1000) : undefined;
