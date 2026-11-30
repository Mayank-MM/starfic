import { describe, expect, it } from 'vitest';
import { formatTime, getActiveLineIndex, getActiveWordIndex, parseLrc } from './lrcParser';

describe('parseLrc', () => {
  it('parses standard LRC timestamps and sorts lines chronologically', () => {
    const raw = `
      [ti:Test Song]
      [00:10.50]Second line
      [00:04.25]First line
      [01:02.000]Third line
    `;
    const { lines, offsetMs } = parseLrc(raw);
    expect(offsetMs).toBe(0);
    expect(lines).toEqual([
      { timeMs: 4250, text: 'First line' },
      { timeMs: 10500, text: 'Second line' },
      { timeMs: 62000, text: 'Third line' },
    ]);
  });

  it('supports multiple timestamps on a single line', () => {
    const raw = '[00:12.00][00:45.50]Chorus line';
    const { lines } = parseLrc(raw);
    expect(lines).toEqual([
      { timeMs: 12000, text: 'Chorus line' },
      { timeMs: 45500, text: 'Chorus line' },
    ]);
  });

  it('applies [offset] header tag', () => {
    const raw = `
      [offset:500]
      [00:05.00]Line one
    `;
    const { lines, offsetMs } = parseLrc(raw);
    expect(offsetMs).toBe(500);
    expect(lines[0].timeMs).toBe(4500);
  });
});

describe('getActiveLineIndex', () => {
  const lines = [
    { timeMs: 2000, text: 'One' },
    { timeMs: 6000, text: 'Two' },
    { timeMs: 12000, text: 'Three' },
  ];

  it('returns -1 before the first line', () => {
    expect(getActiveLineIndex(lines, 1500)).toBe(-1);
  });

  it('returns the exact matching or latest passed line', () => {
    expect(getActiveLineIndex(lines, 2000)).toBe(0);
    expect(getActiveLineIndex(lines, 5999)).toBe(0);
    expect(getActiveLineIndex(lines, 6000)).toBe(1);
    expect(getActiveLineIndex(lines, 20000)).toBe(2);
  });

  it('respects user offsetMs', () => {
    expect(getActiveLineIndex(lines, 5500, 600)).toBe(1);
    expect(getActiveLineIndex(lines, 6200, -500)).toBe(0);
  });
});

describe('getActiveWordIndex', () => {
  const lines = [
    { timeMs: 1000, text: 'clock in the city slows' },
    { timeMs: 6000, text: 'next line' },
  ];

  it('interpolates active word across the line span', () => {
    expect(getActiveWordIndex(lines, 0, 1000, 10000)).toBe(0);
    expect(getActiveWordIndex(lines, 0, 2100, 10000)).toBe(2);
    expect(getActiveWordIndex(lines, 0, 3000, 10000)).toBe(4);
    expect(getActiveWordIndex(lines, -1, 500, 10000)).toBe(-1);
  });
});

describe('formatTime', () => {
  it('formats milliseconds as m:ss', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65000)).toBe('1:05');
    expect(formatTime(-100)).toBe('0:00');
  });
});
