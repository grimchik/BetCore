export const oddsHistory = (base) => {
    return Array.from({ length: 12 }).map((_, i) => ({
        name: `${i}m`,
        odds: +(base + (Math.sin(i / 2) * 0.2 + (Math.random() - 0.5) * 0.05)).toFixed(2),
    }));
};
