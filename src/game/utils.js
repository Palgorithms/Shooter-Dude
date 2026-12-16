
export function map(value, start1, stop1, start2, stop2) {
    return start2 + (value - start1) * (stop2 - start2) / (stop1 - start1);
}

export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

export function normalize(x, y, accel = 1) {
    const len = Math.hypot(x, y);
    return len > 0
        ? { x: (x / len) * accel, y: (y / len) * accel }
        : { x: 0, y: 0 };
}

export function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randFloat(min, max) {
    return Math.random() * (max - min) + min;
}