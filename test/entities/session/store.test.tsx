import {
  createDefaultModeSequenceDelays,
  DEFAULT_MODE_SEQUENCE_DELAYS,
  MAX_SEQUENCE_DELAY_MS,
  MIN_SEQUENCE_DELAY_MS,
  RATE_COUNTER_MIN_VALUE,
  TrainingMode,
  useSessionStore
} from '@/entities/session';
import { act } from 'react';

describe('session store', () => {
  beforeEach(() => {
    window.localStorage.clear();
    const state = useSessionStore.getState();
    state.setRate(0);
    state.setIsPlaying(false);
    state.setMode(TrainingMode.RANDOM_SINGLES);
    useSessionStore.setState({
      sequenceDelays: createDefaultModeSequenceDelays()
    });
  });

  it('should have initial state', () => {
    const state = useSessionStore.getState();
    expect(state.rate).toBe(0);
    expect(state.isPlaying).toBe(false);
    expect(state.mode).toBe(TrainingMode.RANDOM_SINGLES);
    expect(state.resetCount).toBe(0);
    expect(state.sequenceDelays).toEqual(DEFAULT_MODE_SEQUENCE_DELAYS);
  });

  it('should set rate', () => {
    act(() => {
      useSessionStore.getState().setRate(5);
    });
    expect(useSessionStore.getState().rate).toBe(5);
  });

  it('should set isPlaying', () => {
    act(() => {
      useSessionStore.getState().setIsPlaying(true);
    });
    expect(useSessionStore.getState().isPlaying).toBe(true);
  });

  it('should set mode', () => {
    act(() => {
      useSessionStore.getState().setMode(TrainingMode.COMBINATIONS);
    });
    expect(useSessionStore.getState().mode).toBe(TrainingMode.COMBINATIONS);
  });

  it('should reset session and increment resetCount while preserving delay settings', () => {
    act(() => {
      useSessionStore.getState().setSequenceDelay(TrainingMode.COMBINATIONS, {
        strategy: 'fixed',
        fixedDelayMs: 1800
      });
      useSessionStore.getState().setIsPlaying(true);
      useSessionStore.getState().resetSession();
    });
    expect(useSessionStore.getState().isPlaying).toBe(false);
    expect(useSessionStore.getState().resetCount).toBe(1);
    expect(
      useSessionStore.getState().sequenceDelays[TrainingMode.COMBINATIONS]
    ).toMatchObject({
      strategy: 'fixed',
      fixedDelayMs: 1800
    });
  });

  it('updates delay settings independently per training mode and clamps bounds', () => {
    act(() => {
      useSessionStore.getState().setSequenceDelay(TrainingMode.RANDOM_SINGLES, {
        strategy: 'fixed',
        fixedDelayMs: 900
      });
      useSessionStore.getState().setSequenceDelay(TrainingMode.COMBINATIONS, {
        adaptiveMultiplier: 2.25
      });
      useSessionStore.getState().setSequenceDelay(TrainingMode.MIXED, {
        fixedDelayMs: 999999
      });
    });

    const { sequenceDelays } = useSessionStore.getState();
    expect(sequenceDelays[TrainingMode.RANDOM_SINGLES]).toEqual({
      strategy: 'fixed',
      fixedDelayMs: 900,
      adaptiveMultiplier:
        DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.RANDOM_SINGLES]
          .adaptiveMultiplier
    });
    expect(sequenceDelays[TrainingMode.COMBINATIONS]).toEqual({
      strategy: 'adaptive',
      fixedDelayMs:
        DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.COMBINATIONS].fixedDelayMs,
      adaptiveMultiplier: 2.25
    });
    expect(sequenceDelays[TrainingMode.MIXED].fixedDelayMs).toBe(
      MAX_SEQUENCE_DELAY_MS
    );
  });

  it('persists delay settings to localStorage and rehydrates valid values', async () => {
    act(() => {
      useSessionStore.getState().setRate(120);
      useSessionStore.getState().setMode(TrainingMode.MIXED);
      useSessionStore.getState().setSequenceDelay(TrainingMode.MIXED, {
        strategy: 'fixed',
        fixedDelayMs: 1400
      });
    });

    const persistedRaw = window.localStorage.getItem('controls');
    expect(persistedRaw).not.toBeNull();
    const persisted = JSON.parse(persistedRaw as string);
    expect(persisted.state.sequenceDelays[TrainingMode.MIXED]).toMatchObject({
      strategy: 'fixed',
      fixedDelayMs: 1400
    });

    // Reset in-memory store, restore persisted localStorage payload, then rehydrate
    useSessionStore.setState({
      rate: RATE_COUNTER_MIN_VALUE,
      mode: TrainingMode.RANDOM_SINGLES,
      sequenceDelays: createDefaultModeSequenceDelays()
    });
    window.localStorage.setItem('controls', persistedRaw as string);
    await act(async () => {
      await useSessionStore.persist.rehydrate();
    });

    const rehydrated = useSessionStore.getState();
    expect(rehydrated.rate).toBe(120);
    expect(rehydrated.mode).toBe(TrainingMode.MIXED);
    expect(rehydrated.sequenceDelays[TrainingMode.MIXED]).toMatchObject({
      strategy: 'fixed',
      fixedDelayMs: 1400
    });
  });

  it('safely handles outdated or malformed localStorage values on rehydrate', async () => {
    // Outdated persisted state without sequenceDelays
    window.localStorage.setItem(
      'controls',
      JSON.stringify({
        state: {
          rate: 150,
          mode: TrainingMode.COMBINATIONS
        },
        version: 0
      })
    );

    await act(async () => {
      await useSessionStore.persist.rehydrate();
    });

    let state = useSessionStore.getState();
    expect(state.rate).toBe(150);
    expect(state.mode).toBe(TrainingMode.COMBINATIONS);
    expect(state.sequenceDelays).toEqual(DEFAULT_MODE_SEQUENCE_DELAYS);

    // Reset in-memory state first, then seed malformed localStorage payload
    useSessionStore.setState({
      rate: RATE_COUNTER_MIN_VALUE,
      mode: TrainingMode.RANDOM_SINGLES
    });

    window.localStorage.setItem(
      'controls',
      JSON.stringify({
        state: {
          rate: 'bad',
          mode: 'unknownMode',
          sequenceDelays: {
            [TrainingMode.RANDOM_SINGLES]: {
              strategy: 'bogus',
              fixedDelayMs: -50,
              adaptiveMultiplier: 'NaN'
            }
          }
        },
        version: 0
      })
    );

    await act(async () => {
      await useSessionStore.persist.rehydrate();
    });

    state = useSessionStore.getState();
    expect(state.rate).toBe(RATE_COUNTER_MIN_VALUE);
    expect(state.mode).toBe(TrainingMode.RANDOM_SINGLES);
    expect(state.sequenceDelays[TrainingMode.RANDOM_SINGLES]).toEqual({
      strategy:
        DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.RANDOM_SINGLES].strategy,
      fixedDelayMs: MIN_SEQUENCE_DELAY_MS,
      adaptiveMultiplier:
        DEFAULT_MODE_SEQUENCE_DELAYS[TrainingMode.RANDOM_SINGLES]
          .adaptiveMultiplier
    });
  });
});
