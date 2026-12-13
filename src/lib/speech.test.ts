import { describe, expect, it, vi } from 'vitest';
import { findConcept } from '../data/concepts';
import { createSpeechController } from './speech';

describe('starter concepts', () => {
  it('finds concepts case-insensitively and ignores surrounding spaces', () => {
    expect(findConcept('  RESILIENT ')?.word).toBe('resilient');
  });

  it('returns undefined for words outside the starter library', () => {
    expect(findConcept('unknown')).toBeUndefined();
  });
});

describe('speech controller', () => {
  it('reports unsupported browsers without throwing', () => {
    const onStateChange = vi.fn();
    const controller = createSpeechController(onStateChange);
    expect(controller.supported).toBe(false);
    controller.speak('hello');
    expect(onStateChange).not.toHaveBeenCalled();
  });
});
