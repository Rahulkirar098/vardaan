export const ACCESSIBLE = {
  WHEN_UNLOCKED: 'AccessibleWhenUnlocked',
  AFTER_FIRST_UNLOCK: 'AccessibleAfterFirstUnlock',
  ALWAYS: 'AccessibleAlways',
  WHEN_PASSCODE_SET_THIS_DEVICE_ONLY: 'AccessibleWhenPasscodeSetThisDeviceOnly',
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY:
    'AccessibleAfterFirstUnlockThisDeviceOnly',
} as const;

const store = new Map<string, { username: string; password: string }>();

const DEFAULT_SERVICE = 'default';

export const setGenericPassword = jest.fn(
  async (
    username: string,
    password: string,
    options?: { service?: string },
  ) => {
    const service = options?.service ?? DEFAULT_SERVICE;
    store.set(service, { username, password });
    return { service, storage: 'Keychain' };
  },
);

export const getGenericPassword = jest.fn(
  async (options?: { service?: string }) => {
    const service = options?.service ?? DEFAULT_SERVICE;
    const entry = store.get(service);
    if (!entry) {
      return false as const;
    }
    return {
      username: entry.username,
      password: entry.password,
      service,
      storage: 'Keychain',
    };
  },
);

export const resetGenericPassword = jest.fn(
  async (options?: { service?: string }) => {
    const service = options?.service ?? DEFAULT_SERVICE;
    return store.delete(service);
  },
);

export const __resetMockKeychain = () => {
  store.clear();
  setGenericPassword.mockClear();
  getGenericPassword.mockClear();
  resetGenericPassword.mockClear();
};
