const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('projectflow_token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const contentType = response.headers.get('content-type') ?? '';
  const responseBody = await response.text();
  let data = {} as T & {
    message?: string;
    error?: { message?: string };
  };

  if (responseBody && contentType.includes('application/json')) {
    try {
      data = JSON.parse(responseBody) as T & { message?: string };
    } catch {
      throw new Error('The server returned an invalid JSON response.');
    }
  }

  if (!response.ok) {
    throw new Error(
      data.error?.message ?? data.message ?? (responseBody || 'Something went wrong.')
    );
  }

  return data;
}
