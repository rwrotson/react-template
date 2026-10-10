import { describe, expect, it, vi } from 'vitest';

import { createLogger, createNoopLogger, type LogSink } from './logger';

type SinkMock = ReturnType<typeof vi.fn<(...data: unknown[]) => void>>;

function createSink(): LogSink & Record<keyof LogSink, SinkMock> {
  return {
    debug: vi.fn<(...data: unknown[]) => void>(),
    info: vi.fn<(...data: unknown[]) => void>(),
    warn: vi.fn<(...data: unknown[]) => void>(),
    error: vi.fn<(...data: unknown[]) => void>(),
  };
}

const now = (): Date => new Date('2026-01-02T03:04:05.000Z');

describe('createLogger', () => {
  it('skips entries below the configured level', () => {
    const sink = createSink();
    const logger = createLogger({ level: 'warn', format: 'console', sink });

    logger.debug('hidden');
    logger.info('hidden');
    logger.warn('shown');
    logger.error('shown');

    expect(sink.debug).not.toHaveBeenCalled();
    expect(sink.info).not.toHaveBeenCalled();
    expect(sink.warn).toHaveBeenCalledWith('[warn] shown');
    expect(sink.error).toHaveBeenCalledWith('[error] shown');
  });

  it('passes context as a second argument in console format', () => {
    const sink = createSink();
    createLogger({ level: 'debug', format: 'console', sink }).debug('loaded', { count: 2 });

    expect(sink.debug).toHaveBeenCalledWith('[debug] loaded', { count: 2 });
  });

  it('writes one JSON object per entry and serializes errors', () => {
    const sink = createSink();
    const error = new Error('boom');
    createLogger({ level: 'info', format: 'json', sink, now }).info('failed', { error });

    const entry: unknown = JSON.parse(String(sink.info.mock.calls[0]?.[0]));
    expect(entry).toEqual({
      timestamp: '2026-01-02T03:04:05.000Z',
      level: 'info',
      message: 'failed',
      error: { name: 'Error', message: 'boom', stack: error.stack },
    });
  });

  it('adds bound context to child loggers', () => {
    const sink = createSink();
    const logger = createLogger({ level: 'info', format: 'console', sink }).child({
      scope: 'notes',
    });

    logger.child({ id: '1' }).info('opened', { tab: 'all' });

    expect(sink.info).toHaveBeenCalledWith('[info] opened', {
      scope: 'notes',
      id: '1',
      tab: 'all',
    });
  });

  it('uses console and the current time by default', () => {
    const spy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    createLogger({ level: 'info', format: 'json' }).info('hello');

    expect(spy).toHaveBeenCalledOnce();
  });
});

describe('createNoopLogger', () => {
  it('discards every entry', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    createNoopLogger().error('ignored');

    expect(spy).not.toHaveBeenCalled();
  });
});
