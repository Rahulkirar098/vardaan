import {
  AUTH_TOKEN_KEYCHAIN_SERVICE,
  clearAuthToken,
  getAuthToken,
  saveAuthToken,
} from '../src/services/storage';
import * as Keychain from 'react-native-keychain';
import { __resetMockKeychain } from '../__mocks__/react-native-keychain';

describe('Secure Auth Token Storage', () => {
  afterEach(() => {
    __resetMockKeychain();
    jest.restoreAllMocks();
  });

  test('saves, retrieves, and clears token via react-native-keychain', async () => {
    expect(await getAuthToken()).toBeNull();

    await saveAuthToken('  jwt-secret-token  ');

    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'auth_token',
      'jwt-secret-token',
      expect.objectContaining({
        service: AUTH_TOKEN_KEYCHAIN_SERVICE,
      }),
    );
    expect(await getAuthToken()).toBe('jwt-secret-token');

    await clearAuthToken();
    expect(await getAuthToken()).toBeNull();
  });

  test('rejects empty tokens and Keychain write failures', async () => {
    await expect(saveAuthToken('   ')).rejects.toThrow(
      'Cannot store an empty authentication token.',
    );

    jest
      .spyOn(Keychain, 'setGenericPassword')
      .mockResolvedValueOnce(false);

    await expect(saveAuthToken('valid-token')).rejects.toThrow(
      'Failed to store authentication token securely.',
    );
  });
});
