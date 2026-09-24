const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

type LoginPayload = {
  email: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
  teamName: FormDataEntryValue | null;
  department: FormDataEntryValue | null;
  departmentProjectId: FormDataEntryValue | null;
};

type RegisterPayload = LoginPayload & {
  fullName: FormDataEntryValue | null;
  role: string;
};

type CreateTaskPayload = {
  title: string;
  description: string;
  projectId: string;
  department: string;
  sprint: string;
  estimatedHours: number;
  priority: number;
};

async function apiRequest<T>(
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

export function login<T>(payload: LoginPayload) {
  return apiRequest<T>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function register(payload: RegisterPayload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getCurrentUser<T>() {
  return apiRequest<T>('/auth/me');
}

export function getDepartments<T>() {
  return apiRequest<T>('/departments');
}

export function getEmployees<T>() {
  return apiRequest<T>('/employees');
}

export function getTasks<T>() {
  return apiRequest<T>('/tasks');
}

export function getProjects<T>() {
  return apiRequest<T>('/projects');
}

export function getAllocation<T>() {
  return apiRequest<T>('/allocation');
}

export function createTask<T = unknown>(payload: CreateTaskPayload) {
  return apiRequest<T>('/allocation/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function assignTask(taskId: string, userId: string) {
  return apiRequest(`/allocation/tasks/${taskId}/assign`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}
