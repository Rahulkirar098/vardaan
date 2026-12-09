import * as Keychain from 'react-native-keychain';

export const AUTH_TOKEN_KEYCHAIN_SERVICE = 'com.vardaan.auth.token';
const AUTH_TOKEN_USERNAME = 'auth_token';

/**
 * Persists the authentication JWT token in native Keychain / Keystore storage.
 */
export async function saveAuthToken(token: string): Promise<void> {
  const normalizedToken = token.trim();
  if (!normalizedToken) {
    throw new Error('Cannot store an empty authentication token.');
  }

  const result = await Keychain.setGenericPassword(
    AUTH_TOKEN_USERNAME,
    normalizedToken,
    {
      service: AUTH_TOKEN_KEYCHAIN_SERVICE,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    },
  );

  if (!result) {
    throw new Error('Failed to store authentication token securely.');
  }
}

/**
 * Retrieves the stored authentication token from Keychain / Keystore, or null.
 */
export async function getAuthToken(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({
    service: AUTH_TOKEN_KEYCHAIN_SERVICE,
  });

  if (!credentials || !credentials.password) {
    return null;
  }

  return credentials.password;
}

/**
 * Removes the stored authentication token from Keychain / Keystore.
 */
export async function clearAuthToken(): Promise<boolean> {
  return Keychain.resetGenericPassword({
    service: AUTH_TOKEN_KEYCHAIN_SERVICE,
  });
}
