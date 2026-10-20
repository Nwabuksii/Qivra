import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

<<<<<<< HEAD
export const API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const KEY = 'vq_token';

// SecureStore has no web implementation, so web uses localStorage.
export const getItem = async (k: string) =>
  Platform.OS === 'web' ? localStorage.getItem(k) : SecureStore.getItemAsync(k);

export const setItem = async (k: string, v: string | null) => {
  if (Platform.OS === 'web') return v ? localStorage.setItem(k, v) : localStorage.removeItem(k);
  return v ? SecureStore.setItemAsync(k, v) : SecureStore.deleteItemAsync(k);
};

export const getToken = () => getItem(KEY);
export const setToken = (token: string | null) => setItem(KEY, token);

=======
const API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const KEY = 'vq_token';

// SecureStore has no web implementation, so web uses localStorage.
export const getToken = async () =>
  Platform.OS === 'web' ? localStorage.getItem(KEY) : SecureStore.getItemAsync(KEY);

export const setToken = async (token: string | null) => {
  if (Platform.OS === 'web') return token ? localStorage.setItem(KEY, token) : localStorage.removeItem(KEY);
  return token ? SecureStore.setItemAsync(KEY, token) : SecureStore.deleteItemAsync(KEY);
};

>>>>>>> d285df0d4941a07ee27bd7dc1a8fdabc026dc03f
/** fetch against the backend, adding the signed-in user's token. */
export async function api(path: string, init: RequestInit = {}) {
  const token = await getToken();
  return fetch(`${API}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
}
