export function fullButton(className?: string, text?: string): string;
export const fullIcon: string;
export const fullLabel: string;
export function fullSupported(doc?: Document): boolean;
export function places(box: { x: number; y: number; w: number; h: number }, size?: number, gap?: number, step?: number): [number, number][];
export function setupFullscreen(options?: { lock?: string }): void;
