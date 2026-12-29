// The word lists are written one card a line, Arabic | Latin, so that anybody can correct them.
export const lines = (text) => text.trim().split('\n').map((line) => line.split('|').map((x) => x.trim()));

export const both = ([ar, lt]) => ({ ar, lt });
