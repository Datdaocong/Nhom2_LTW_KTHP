const API_BASE = '/api';

export const apiRequest = async (path, options = {}) => {
  const { method = 'GET', body, headers = {} } = options;
  const token = localStorage.getItem('token');

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Có lỗi xảy ra khi gọi máy chủ');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};
