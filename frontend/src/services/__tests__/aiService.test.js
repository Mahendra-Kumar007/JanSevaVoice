import { describe, it, expect } from 'vitest';
import {
  processAssistantQuery,
  matchesKeywordList,
  extractLocationFromText,
} from '../aiService.js';
import { buildInitialDemoComplaints } from '../../data/demoData.js';

const demos = buildInitialDemoComplaints(Date.now());

describe('aiService intent router', () => {
  it('matches Latin words with boundaries and Devanagari with substring', () => {
    expect(matchesKeywordList('my first complaint', ['fir'])).toBe(false);
    expect(matchesKeywordList('flight delayed at airport', ['light', 'streetlight'])).toBe(false);
    expect(matchesKeywordList('need to file an FIR today', ['fir'])).toBe(true);
    expect(matchesKeywordList('सड़क पर बड़ा गड्ढा है', ['सड़क', 'गड्ढा'])).toBe(true);
  });

  it('does NOT trigger police guidance for "my first complaint"', async () => {
    const res = await processAssistantQuery('my first complaint about water pipe', 'en', demos);
    expect(res.intent).not.toBe('police_guidance');
    expect(res.intent).toBe('draft_complaint');
    expect(res.draftData.department).toBe('Water Supply');
  });

  it('does NOT trigger streetlights for "flight delayed"', async () => {
    const res = await processAssistantQuery('flight delayed', 'en', demos);
    expect(res.intent).toBe('unknown');
  });

  it('maps Hinglish water, road, and garbage complaints to the right departments', async () => {
    const water = await processAssistantQuery('Ward 4 me paani nahi aa raha pipe leak hai', 'en', demos);
    expect(water.intent).toBe('draft_complaint');
    expect(water.draftData.department).toBe('Water Supply');
    expect(water.missingLocation).toBe(false);

    const road = await processAssistantQuery('sadak par bada gaddha hai', 'en', demos);
    expect(road.intent).toBe('draft_complaint');
    expect(road.draftData.department).toBe('Roads & Infrastructure');
    expect(road.missingLocation).toBe(true);

    const garbage = await processAssistantQuery('gali me kachra pada hai safai nahi hui', 'en', demos);
    expect(garbage.intent).toBe('draft_complaint');
    expect(garbage.draftData.department).toBe('Sanitation & Garbage');
  });

  it('triggers police_guidance on genuine police/bribe/threat terms', async () => {
    const res = await processAssistantQuery('Adhikari ne rishwat maangi aur dhamki di', 'en', demos);
    expect(res.intent).toBe('police_guidance');
  });

  it('finds existing and missing JSV reference IDs', async () => {
    const found = await processAssistantQuery('Check status of JSV-DEMO-1001', 'en', demos);
    expect(found.intent).toBe('track_found');
    expect(found.referenceId).toBe('JSV-DEMO-1001');

    const missing = await processAssistantQuery('Track JSV-99999999-AAAAAA', 'en', demos);
    expect(missing.intent).toBe('track_not_found');
  });

  it('returns unknown intent for greetings and short unmatched queries', async () => {
    const hello = await processAssistantQuery('hello', 'en', demos);
    expect(hello.intent).toBe('unknown');

    const namaste = await processAssistantQuery('namaste', 'hi', demos);
    expect(namaste.intent).toBe('unknown');
  });

  it('extracts ward/sector location phrases cleanly', () => {
    expect(extractLocationFromText('Pipe leaking in Ward 14 near market')).toMatch(/Ward 14/i);
    expect(extractLocationFromText('Road broken')).toBe('');
  });
});
