import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ask, askJson } from '../../src/ai/client';

function okResponse(content: string): Response {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });
}

function mockFetch(impl: (url: string, init: RequestInit) => Promise<Response>) {
  const fn = vi.fn(impl);
  vi.stubGlobal('fetch', fn);
  return fn;
}

function sentBody(fn: ReturnType<typeof mockFetch>): Record<string, unknown> {
  const init = fn.mock.calls[0]![1];
  return JSON.parse(String(init.body)) as Record<string, unknown>;
}

const isObj = (v: unknown): v is { a: number } =>
  typeof v === 'object' && v !== null && typeof (v as { a?: unknown }).a === 'number';

// A developer's .env.local is loaded into import.meta.env by Vitest. Pin every
// AI variable to "unset" so these tests behave the same on every machine.
beforeEach(() => {
  for (const key of [
    'VITE_AI_BASE_URL',
    'VITE_AI_API_KEY',
    'VITE_AI_MODEL',
    'VITE_AI_REASONING_EFFORT',
    'VITE_AI_JSON_MODE',
  ]) {
    vi.stubEnv(key, '');
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('ask', () => {
  it('returns trimmed content on 200', async () => {
    mockFetch(async () => okResponse('  hi  '));
    expect(await ask('x')).toBe('hi');
  });

  it('returns null on a 500 response', async () => {
    mockFetch(async () => new Response('boom', { status: 500 }));
    expect(await ask('x')).toBeNull();
  });

  it('returns null when fetch rejects', async () => {
    mockFetch(async () => {
      throw new TypeError('network down');
    });
    expect(await ask('x')).toBeNull();
  });

  it('returns null on timeout', async () => {
    mockFetch(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          );
        }),
    );
    expect(await ask('x', { timeoutMs: 20 })).toBeNull();
  });

  it('returns null on an empty reply', async () => {
    mockFetch(async () => okResponse('   '));
    expect(await ask('x')).toBeNull();
  });

  it('omits temperature unless given', async () => {
    const fn = mockFetch(async () => okResponse('ok'));
    await ask('x');
    expect(sentBody(fn)).not.toHaveProperty('temperature');

    const fn2 = mockFetch(async () => okResponse('ok'));
    await ask('x', { temperature: 0.2 });
    expect(sentBody(fn2).temperature).toBe(0.2);
  });

  it('sends reasoning_effort only when configured', async () => {
    const fn = mockFetch(async () => okResponse('ok'));
    await ask('x');
    expect(sentBody(fn)).not.toHaveProperty('reasoning_effort');

    vi.stubEnv('VITE_AI_REASONING_EFFORT', 'low');
    const fn2 = mockFetch(async () => okResponse('ok'));
    await ask('x');
    expect(sentBody(fn2).reasoning_effort).toBe('low');
  });
});

describe('askJson', () => {
  it('strips json fences and returns the guarded object', async () => {
    mockFetch(async () => okResponse('```json\n{"a":1}\n```'));
    expect(await askJson('x', isObj)).toEqual({ a: 1 });
  });

  it('returns null for invalid JSON', async () => {
    mockFetch(async () => okResponse('not json'));
    expect(await askJson('x', isObj)).toBeNull();
  });

  it('returns null when the guard rejects', async () => {
    mockFetch(async () => okResponse('{"a":"nope"}'));
    expect(await askJson('x', isObj)).toBeNull();
  });

  it('sends response_format only with VITE_AI_JSON_MODE=1 and json: true', async () => {
    // Mode off: absent even for askJson.
    const off = mockFetch(async () => okResponse('{"a":1}'));
    await askJson('x', isObj);
    expect(sentBody(off)).not.toHaveProperty('response_format');

    vi.stubEnv('VITE_AI_JSON_MODE', '1');

    // Mode on, plain ask: absent.
    const plain = mockFetch(async () => okResponse('hi'));
    await ask('x');
    expect(sentBody(plain)).not.toHaveProperty('response_format');

    // Mode on, askJson: present.
    const on = mockFetch(async () => okResponse('{"a":1}'));
    await askJson('x', isObj);
    expect(sentBody(on).response_format).toEqual({ type: 'json_object' });
  });
});
