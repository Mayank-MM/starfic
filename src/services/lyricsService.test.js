import { describe, expect, it } from 'vitest';
import { cleanTrackTitle } from './lyricsService';

describe('cleanTrackTitle', () => {
  it('strips remastered, feat, and Bollywood From suffixes for better lyrics search', () => {
    expect(cleanTrackTitle('Bohemian Rhapsody - Remastered 2011')).toBe('Bohemian Rhapsody');
    expect(cleanTrackTitle('Blinding Lights (feat. Someone)')).toBe('Blinding Lights');
    expect(cleanTrackTitle('Starboy [Deluxe Edition]')).toBe('Starboy');
    expect(cleanTrackTitle('Tum Hi Ho (From "Aashiqui 2")')).toBe('Tum Hi Ho');
    expect(cleanTrackTitle('Kesariya - From "Brahmāstra"')).toBe('Kesariya');
  });
});
