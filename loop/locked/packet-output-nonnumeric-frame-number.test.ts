import { describe, it, expect } from 'vitest';

import { parsePacketOutput } from '../../../src/captures/parsePacketOutput.js';
import { AnalysisOutputError } from '../../../src/domain/analysisErrorCore.js';

const packet = (frameNumber: string) =>
  JSON.stringify([
    { _source: { layers: { 'frame.number': [frameNumber], 'ip.src': ['10.0.0.1'] } } },
  ]);

describe('packet output frame number representation', () => {
  it('reports a non-numeric frame.number as an analysis output failure', () => {
    // Currently: BigInt("not-a-frame") throws a raw SyntaxError that escapes
    // the captures boundary instead of the typed producer-output failure.
    expect(() => parsePacketOutput(packet('not-a-frame'), ['ip.src'])).toThrow(
      AnalysisOutputError,
    );
  });

  it('reports a fractional frame.number as an analysis output failure', () => {
    // Currently: BigInt("1.5") throws SyntaxError; a frame number is an
    // integer index in the export metadata, never a decimal.
    expect(() => parsePacketOutput(packet('1.5'), ['ip.src'])).toThrow(
      AnalysisOutputError,
    );
  });
});