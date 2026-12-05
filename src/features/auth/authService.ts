import { StoredUser } from './authStorage';

const DUMMY_JSON_URL = 'https://dummyjson.com';
const NETWORK_ERROR_MESSAGE = 'Unable to reach the server. Check your connection and try again.';

/** POSTs JSON and converts transport failures into a friendly message. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function postJson(path: string, body: unknown): Promise<{ ok: boolean; data: any }> {
  let response: Response;
  try {
    response = await fetch(`${DUMMY_JSON_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let data: any = {};
  try {
    data = await response.json();
  } catch {
    if (response.ok) throw new Error('Unexpected response from the server. Please try again.');
  }
  return { ok: response.ok, data };
}

export interface LoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  token?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface RegisterResponse {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
}

export const authService = {
  async login(username: string, password: string): Promise<{ token: string; user: StoredUser }> {
    const { ok, data } = await postJson('/auth/login', {
      username: username.trim(),
      password: password.trim(),
      expiresInMins: 60 * 24, // 24 hours
    });

    if (!ok) {
      throw new Error(data.message || 'Invalid username or password');
    }

    const token = data.accessToken || data.token;
    if (!token) {
      throw new Error('Authentication succeeded but no token received');
    }

    const user: StoredUser = {
      id: data.id,
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,
    };

    return { token, user };
  },

  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    const { ok, data } = await postJson('/users/add', {
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      username: payload.username.trim(),
      email: payload.email.trim(),
      password: payload.password,
    });

    if (!ok) {
      throw new Error(data.message || 'Registration failed');
    }

    return {
      id: data.id,
      firstName: data.firstName,
      lastName: data.lastName,
      username: data.username,
      email: data.email,
    };
  },
};
