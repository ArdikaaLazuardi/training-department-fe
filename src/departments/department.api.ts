export type Department = {
  id: string
  code: string
  name: string
  description?: string
  isActive: boolean
  createdAt?: string | Date
  updatedAt?: string | Date
}

export type FindAllParams = { page: number; limit: number; search?: string }
export type FindAllResponse = { data: Department[]; total: number; page: number; limit: number }

export type CreateDepartmentDto = { code: string; name: string; description?: string }
export type UpdateDepartmentDto = { code?: string; name?: string; description?: string }

const BASE_URL = 'http://localhost:3000' 

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  })

  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    const msg = (data && (data.message || data.error)) || res.statusText
    throw new Error(msg)
  }

  return data as T
}

export const departmentApi = {
  findAll(params: FindAllParams) {
    const qs = new URLSearchParams({
      page: String(params.page),
      limit: String(params.limit),
    })
    if (params.search) qs.set('search', params.search)
    return request<FindAllResponse>(`/departments?${qs.toString()}`)
  },

  findById(id: string) {
    return request<Department>(`/departments/${id}`)
  },

  create(dto: CreateDepartmentDto) {
    return request<Department>(`/departments`, {
      method: 'POST',
      body: JSON.stringify(dto),
    })
  },

  update(id: string, dto: UpdateDepartmentDto) {
    return request<Department>(`/departments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    })
  },

  async remove(id: string): Promise<void> {
    await request<unknown>(`/departments/${id}`, { method: 'DELETE' })
  },
}
