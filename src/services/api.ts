const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';
const TOKEN_KEY = 'projectflow_token';
const USER_KEY = 'projectflow_user';

export function getAuthToken() {
  return (
    localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
  );
}

export function getStoredUser<T>() {
  const storedUser =
    localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);

  return storedUser ? (JSON.parse(storedUser) as T) : null;
}

export function storeAuth(
  token: string,
  user: unknown,
  remember: boolean
) {
  const storage = remember ? localStorage : sessionStorage;
  const otherStorage = remember ? sessionStorage : localStorage;

  otherStorage.removeItem(TOKEN_KEY);
  otherStorage.removeItem(USER_KEY);
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

type LoginPayload = {
  email: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
};

type RegisterPayload = LoginPayload & {
  fullName: FormDataEntryValue | null;
  role: string;
  department: FormDataEntryValue | null;
};

type CreateTaskPayload = {
  title: string;
  description: string;
  projectId: string;
  department: string;
  sprint: string;
  estimatedHours: number;
  priority: number;
  complexity: number;
};

export type CreateProjectPayload = {
  name: string;
  description?: string;
  status?: 'PLANNING' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  startDate: string;
  dueDate: string;
};

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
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

export function updateCurrentUser<T>(payload: { skills: string[] }) {
  return apiRequest<T>('/auth/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function getDepartments<T>() {
  return apiRequest<T>('/departments');
}

export function getEmployeeList<T>() {
  return apiRequest<T>('/employees');
}

export function getManagers<T>() {
  return apiRequest<T>('/employees/managers');
}

export function getTasks<T>() {
  return apiRequest<T>('/tasks');
}

export function getReviewTasks<T>() {
  return apiRequest<T>('/tasks/review');
}

export function updateReviewTask<T>(taskId: string, payload: {
  title: string;
  description: string;
  reviewComment: string;
  userId: string;
}) {
  return apiRequest<T>(`/tasks/${taskId}/review`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export type BurnoutAnalytics = {
  highBurnoutMembers: number;
  averageWeeklyOvertime: number;
  teamWellBeingScore: number;
  sustainedHighLoadMembers: number;
  overdueCompletedTasks: number;
  overloadedTaskMembers: number;
  monitoredMembers: number;
  riskStatusCounts: {
    high: number;
    elevated: number;
    healthy: number;
  };
};

export type BurnoutMember = {
  id: string;
    initials: string;
    name: string;
    role: string;
    squad: string;
    risk: string;
    riskLevel: 'critical' | 'high' | 'elevated' | 'healthy';
    message: string;
    metrics: {
      title: string;
      value: string;
      detail: string;
      valueClass: string;
      progressClass?: string;
    }[];
    action1: string;
    action2: string;
    action1Icon?: 'calendar' | 'users' | 'eye';
    action1Type: 'red' | 'blue' | 'dark' | 'green-dark';
    healthy?: boolean;
    monitored?: boolean;
    monitoringStatus?: 'MONITORING' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
};

export function getBurnoutAnalytics(filters: {
  department?: string;
  riskStatus?: string;
} = {}) {
  const query = new URLSearchParams();
  if (filters.department) query.set('department', filters.department);
  if (filters.riskStatus) query.set('riskStatus', filters.riskStatus);
  const suffix = query.toString() ? `?${query.toString()}` : '';

  return apiRequest<{ analytics: BurnoutAnalytics }>(
    `/burnout/analytics${suffix}`
  );
}

export function getBurnoutMembers(filters: {
  department?: string;
  riskStatus?: string;
} = {}) {
  const query = new URLSearchParams();
  if (filters.department) query.set('department', filters.department);
  if (filters.riskStatus) query.set('riskStatus', filters.riskStatus);
  const suffix = query.toString() ? `?${query.toString()}` : '';

  return apiRequest<{ members: BurnoutMember[]; monitoredMembers: number }>(
    `/burnout/members${suffix}`,
  );
}

export type LoadMonitoringResponse = {
  monitored: boolean;
  status: 'MONITORING' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  startedAt?: string;
  workload?: {
    capacity: number;
    estimatedHours: number;
    activeTaskCount: number;
    overdueTaskCount: number;
    status: 'MONITORING' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  };
};

export function startLoadMonitoring(employeeId: string) {
  return apiRequest<LoadMonitoringResponse>(`/monitoring/${employeeId}`, {
    method: 'POST',
  });
}

export function stopLoadMonitoring(employeeId: string) {
  return apiRequest<LoadMonitoringResponse>(`/monitoring/${employeeId}`, {
    method: 'DELETE',
  });
}

export function getLoadMonitoring(employeeId: string) {
  return apiRequest<LoadMonitoringResponse>(`/monitoring/${employeeId}`);
}

export type NotificationItem = {
  id: string;
  type: string;
  message: string;
  readAt: string | null;
  createdAt: string;
};

export function getNotifications<T = { notifications: NotificationItem[] }>() {
  return apiRequest<T>('/notifications');
}

export function getTaskWebSocketUrl() {
  const apiUrl = new URL(API_URL);
  apiUrl.protocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';
  apiUrl.pathname = '/ws/tasks';
  apiUrl.search = '';

  const token = getAuthToken();
  if (token) apiUrl.searchParams.set('token', token);

  return apiUrl.toString();
}

export function updateTaskStatus<T>(
  taskId: string,
  status: 'TODO' | 'IN_PROGRESS' | 'PAUSED' | 'UNDER_REVIEW' | 'DONE',
  comment?: string
) {
  return apiRequest<T>(`/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, ...(comment !== undefined ? { comment } : {}) }),
  });
}

export function getProjects<T>() {
  return apiRequest<T>('/getprojectlist');
}

export function createProject<T = unknown>(payload: CreateProjectPayload) {
  return apiRequest<T>('/createproject', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getAllocation<T>() {
  return apiRequest<T>('/allocation');
}

export function getAllocationWebSocketUrl() {
  const apiUrl = new URL(API_URL);
  apiUrl.protocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';
  apiUrl.pathname = '/ws/allocation';
  apiUrl.search = '';

  const token = getAuthToken();
  if (token) apiUrl.searchParams.set('token', token);

  return apiUrl.toString();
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

export function autoAssignTasks<T>(options: { taskIds?: string[]; dryRun?: boolean } = {}) {
  return apiRequest<T>('/allocation/auto-assign', {
    method: 'POST',
    body: JSON.stringify(options),
  });
}
