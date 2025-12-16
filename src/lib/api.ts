// API 调用工具函数

const API_BASE_URL = 'http://localhost:3001/api';

// 获取token
const getToken = () => {
  const authStorage = localStorage.getItem('auth-storage');
  if (authStorage) {
    const parsed = JSON.parse(authStorage);
    return parsed.state?.token;
  }
  return null;
};

// 通用请求函数
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: '请求失败' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// API 方法
export const api = {
  // 认证相关
  auth: {
    login: (username: string, password: string) =>
      request<{ token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    logout: () =>
      request('/auth/logout', { method: 'POST' }),
    getCurrentUser: () =>
      request<any>('/auth/me'),
  },

  // 发票相关
  invoices: {
    list: (params?: any) => {
      const query = new URLSearchParams(params).toString();
      return request<any>(`/invoices${query ? `?${query}` : ''}`);
    },
    getById: (id: string) =>
      request<any>(`/invoices/${id}`),
    create: (data: any) =>
      request<any>('/invoices', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateStatus: (id: string, status: string, remarks?: string) =>
      request<any>(`/invoices/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, remarks }),
      }),
    delete: (id: string) =>
      request<any>(`/invoices/${id}`, { method: 'DELETE' }),
  },

  // 统计相关
  statistics: {
    get: () => request<any>('/statistics'),
    getTrends: (days?: number) => {
      const query = days ? `?days=${days}` : '';
      return request<any>(`/statistics/trends${query}`);
    },
  },

  // 风险企业相关
  riskEnterprises: {
    list: (params?: any) => {
      const query = new URLSearchParams(params).toString();
      return request<any>(`/risk-enterprises${query ? `?${query}` : ''}`);
    },
    getById: (id: string) =>
      request<any>(`/risk-enterprises/${id}`),
    create: (data: any) =>
      request<any>('/risk-enterprises', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: any) =>
      request<any>(`/risk-enterprises/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<any>(`/risk-enterprises/${id}`, { method: 'DELETE' }),
    getTags: () =>
      request<any>('/risk-enterprises/tags/list'),
    getStatistics: () =>
      request<any>('/risk-enterprises/statistics'),
  },

  // 审核规则相关
  auditRules: {
    list: () => request<{ success: boolean; data: any[] }>('/audit-rules'),
    get: (id: string) => request<{ success: boolean; data: any }>(`/audit-rules/${id}`),
    create: (data: any) => request<{ success: boolean; data: any }>('/audit-rules', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    update: (id: string, data: any) => request<{ success: boolean; message: string }>(`/audit-rules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    delete: (id: string) => request<{ success: boolean; message: string }>(`/audit-rules/${id}`, {
      method: 'DELETE'
    })
  },

  expenseCategories: {
    list: () => request<{ success: boolean; data: any[] }>('/expense-categories'),
    active: () => request<{ success: boolean; data: any[] }>('/expense-categories/active'),
    get: (id: string) => request<{ success: boolean; data: any }>(`/expense-categories/${id}`),
    create: (data: any) => request<{ success: boolean; data: any }>('/expense-categories', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    update: (id: string, data: any) => request<{ success: boolean; message: string }>(`/expense-categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    delete: (id: string) => request<{ success: boolean; message: string }>(`/expense-categories/${id}`, {
      method: 'DELETE'
    })
  },

  // 规则分类相关
  ruleCategories: {
    list: (params?: any) => {
      const query = new URLSearchParams(params).toString();
      return request<any>(`/rule-categories${query ? `?${query}` : ''}`);
    },
    getById: (id: string) =>
      request<any>(`/rule-categories/${id}`),
    create: (data: any) =>
      request<any>('/rule-categories', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: any) =>
      request<any>(`/rule-categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<any>(`/rule-categories/${id}`, { method: 'DELETE' }),
  },
};
