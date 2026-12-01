const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit & { token?: string; orgId?: string } = {}
): Promise<T> {
  const { token, orgId, headers = {}, ...rest } = options;

  const resolvedToken = token || (typeof window !== 'undefined' ? localStorage.getItem('flowops_token') : null);
  const resolvedOrgId = orgId || (typeof window !== 'undefined' ? localStorage.getItem('flowops_org_id') : null);

  const reqHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (resolvedToken) {
    reqHeaders['Authorization'] = `Bearer ${resolvedToken}`;
  }

  if (resolvedOrgId) {
    reqHeaders['X-Organization-Id'] = resolvedOrgId;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...rest,
    headers: reqHeaders,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.error?.message || data?.message || `Request failed with status ${res.status}`);
  }

  return data.data !== undefined ? data.data : data;
}
