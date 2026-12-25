import { describe, it, expect, vi } from 'vitest';

vi.mock('../supabase', () => ({ supabase: {}, MOCK_MODE: false }));
const { mergeVisits, latestUpdatedAt } = await import('./visits');

describe('visit cache merge', () => {
  const cached = [
    { id: 'b', visit_date: '2026-12-02', updated_at: '2026-12-02T01:00:00Z', status: 'old' },
    { id: 'a', visit_date: '2026-12-01', updated_at: '2026-12-01T01:00:00Z' },
  ];

  it('replaces edited rows, adds new rows, keeps visit_date desc order', () => {
    const delta = [
      { id: 'b', visit_date: '2026-12-02', updated_at: '2026-12-05T00:00:00Z', status: 'new' },
      { id: 'c', visit_date: '2026-12-03', updated_at: '2026-12-03T00:00:00Z' },
    ];
    const rows = mergeVisits(cached, delta);
    expect(rows.map(v => v.id)).toEqual(['c', 'b', 'a']);
    expect(rows.find(v => v.id === 'b').status).toBe('new');
  });

  it('lastSync advances to newest updated_at and never goes backwards', () => {
    expect(latestUpdatedAt(cached)).toBe('2026-12-02T01:00:00Z');
    expect(latestUpdatedAt([], '2026-12-09T00:00:00Z')).toBe('2026-12-09T00:00:00Z');
    expect(latestUpdatedAt([{ updated_at: '2026-12-01T00:00:00Z' }], '2026-12-09T00:00:00Z')).toBe('2026-12-09T00:00:00Z');
  });
});
