export type Department = {
  id: number;
  code: string;
  name: string;
  description?: string;
};

export type CreateDepartmentDto = {
  code: string;
  name: string;
  description?: string;
};

export type UpdateDepartmentDto = Partial<CreateDepartmentDto>;

const BASE = '/api';

async function req<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const departmentsApi = {
  list: () => req<Department[]>('/departments'),
  get: (id: number) => req<Department>(`/departments/${id}`),
  create: (dto: CreateDepartmentDto) =>
    req<Department>('/departments', { method: 'POST', body: JSON.stringify(dto) }),
  update: (id: number, dto: UpdateDepartmentDto) =>
    req<Department>(`/departments/${id}`, { method: 'PATCH', body: JSON.stringify(dto) }),
  remove: (id: number) =>
    req<Department>(`/departments/${id}`, { method: 'DELETE' }),
};
