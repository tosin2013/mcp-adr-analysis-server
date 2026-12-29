import { describe, expect, it } from 'vitest';
import { ResourceRouter } from '../../src/resources/resource-router.js';

function createRouter() {
  const router = new ResourceRouter();
  router.register('/research/{topic}', async (params, query) => ({
    data: { topic: params['topic'], limit: query.get('limit') },
    contentType: 'application/json',
    lastModified: '2026-01-01T00:00:00Z',
    cacheKey: 'research',
    ttl: 60,
  }));
  return router;
}

describe('ResourceRouter', () => {
  it.each(['adr://research/event%20sourcing?limit=5', 'adr:///research/event%20sourcing?limit=5'])(
    'routes %s with a decoded parameter and separate query',
    async uri => {
      const router = createRouter();
      expect(router.canRoute(uri)).toBe(true);
      await expect(router.route(uri)).resolves.toMatchObject({
        data: { topic: 'event sourcing', limit: '5' },
      });
    }
  );

  it('does not discard an unrelated host when matching an ADR path', async () => {
    const router = createRouter();
    const uri = 'adr://other/research/topic';
    expect(router.canRoute(uri)).toBe(false);
    await expect(router.route(uri)).rejects.toThrow('No route found');
  });

  it('rejects malformed URLs during route discovery', () => {
    expect(createRouter().canRoute('invalid URI')).toBe(false);
  });
});
