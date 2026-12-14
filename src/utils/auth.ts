export interface AuthUser {
  username: string;
  role: string;
}

export interface LoginError {
  message: string;
  status: number;
  remainingAttempts?: number;
  retryAfterSeconds?: number;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) {
      return null;
    }
    const data = (await res.json()) as { authenticated?: boolean; user?: AuthUser };
    if (data.authenticated && data.user) {
      return data.user;
    }
    return null;
  } catch {
    return null;
  }
}

export async function loginWithPassword(
  username: string,
  password: string,
  rememberMe: boolean
): Promise<AuthUser> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, rememberMe }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    authenticated?: boolean;
    user?: AuthUser;
    error?: string;
    remainingAttempts?: number;
    retryAfterSeconds?: number;
  };

  if (!res.ok || !data.authenticated || !data.user) {
    const err: LoginError = {
      message: data.error || 'Unable to sign in. Please try again.',
      status: res.status,
      remainingAttempts: data.remainingAttempts,
      retryAfterSeconds: data.retryAfterSeconds,
    };
    throw err;
  }

  return data.user;
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Ignore network errors on logout
  }
}
