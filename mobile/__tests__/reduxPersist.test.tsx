import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { persistConfig, persistor, store } from '../src/redux';
import {
  setAuthenticated,
  setUnauthenticated,
} from '../src/redux/reducer/auth';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const flushMicrotasks = () =>
  new Promise<void>(resolve => setImmediate(resolve));

describe('Selective Redux Persist', () => {
  afterEach(() => {
    store.dispatch(setUnauthenticated());
  });

  test('whitelists only common and excludes auth and accessToken from AsyncStorage', async () => {
    expect(persistConfig.whitelist).toEqual(['common']);
    expect(persistConfig.whitelist).not.toContain('auth');

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    try {
      await flushMicrotasks();
      expect(persistor.getState().bootstrapped).toBe(true);
      expect(store.getState()._persist.rehydrated).toBe(true);

      store.dispatch(
        setAuthenticated({
          user: { id: 'u-1', name: 'Dr. Test', email: 'test@vardaan.local' },
          accessToken: 'sensitive-token-value',
        }),
      );

      await persistor.flush();
      const persistedRaw = await AsyncStorage.getItem('persist:root');

      expect(persistedRaw).not.toBeNull();
      const persistedJson = JSON.parse(persistedRaw as string);

      expect(persistedJson).toHaveProperty('common');
      expect(persistedJson).not.toHaveProperty('auth');
      expect(persistedRaw).not.toContain('accessToken');
      expect(persistedRaw).not.toContain('sensitive-token-value');
      expect(errorSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });

  test('App renders SplashScreen through PersistGate after rehydration', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    try {
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<App />);
        await flushMicrotasks();
      });

      const json = JSON.stringify(renderer?.toJSON());
      expect(json).toContain('VARDAAN');
      expect(json).toContain('Healthcare Workforce Management');
    } finally {
      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    }
  });
});
