import { describe, expect, it } from 'vitest';
import { cleanTrackTitle } from './lyricsService';

describe('cleanTrackTitle', () => {
  it('strips remastered and feat suffixes for better lyrics search', () => {
    expect(cleanTrackTitle('Bohemian Rhapsody - Remastered 2011')).toBe('Bohemian Rhapsody');
    expect(cleanTrackTitle('Blinding Lights (feat. Someone)')).toBe('Blinding Lights');
    expect(cleanTrackTitle('Starboy [Deluxe Edition]')).toBe('Starboy');
  });
});
