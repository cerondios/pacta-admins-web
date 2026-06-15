import type {
  AdminAuthResponse,
  AdminMember,
  CreateAdminPayload,
  UserReviewRequest,
  KycReviewItem,
  ComplianceDocReviewItem,
  PropertyReviewItem,
  ComplianceDocConfig,
  CreateComplianceDocConfigPayload,
  PropertyAttributeConfig,
  CreatePropertyAttributeConfigPayload,
} from './types'
import { getOperatorCookie } from './cookies'

declare const process: { env: Record<string, string | undefined> };
const BASE_URL = typeof window === 'undefined'
  ? (process.env.BACKEND_URL ?? 'http://localhost:8080')
  : ''

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getOperatorCookie()

  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'X-Operator-Token': token } : {}),
      ...options?.headers,
    },
    ...options,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message ?? body.error ?? `HTTP ${res.status}`)
  }

  const text = await res.text()
  return text ? JSON.parse(text) : (undefined as unknown as T)
}

export const adminAuthApi = {
  login(email: string, password: string): Promise<AdminAuthResponse> {
    return request('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },
}

export const adminApi = {
  listAll(): Promise<AdminMember[]> {
    return request('/api/admin/admins')
  },
  create(body: CreateAdminPayload): Promise<AdminMember> {
    return request('/api/admin/admins', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },
}

export const complianceConfigApi = {
  listAll(): Promise<ComplianceDocConfig[]> {
    return request('/api/admin/compliance/configs')
  },
  listByCountry(countryCode: string): Promise<ComplianceDocConfig[]> {
    return request(`/api/admin/compliance/configs?country=${encodeURIComponent(countryCode)}`)
  },
  create(body: CreateComplianceDocConfigPayload): Promise<ComplianceDocConfig> {
    return request('/api/admin/compliance/configs', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },
  delete(id: string): Promise<void> {
    return request(`/api/admin/compliance/configs/${id}`, { method: 'DELETE' })
  },
}

export const propertyConfigApi = {
  listAll(): Promise<PropertyAttributeConfig[]> {
    return request('/api/property-configs/all')
  },
  create(body: CreatePropertyAttributeConfigPayload): Promise<PropertyAttributeConfig> {
    return request('/api/property-configs', {
      method: 'POST',
      body: JSON.stringify(body),
    })
  },
  patch(id: string, body: { display_name?: string; enabled?: boolean }): Promise<PropertyAttributeConfig> {
    return request(`/api/property-configs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
  },
  delete(id: string): Promise<void> {
    return request(`/api/property-configs/${id}`, { method: 'DELETE' })
  },
}

export const filesApi = {
  getViewUrl(key: string): Promise<{ url: string }> {
    return request(`/api/files/url?key=${encodeURIComponent(key)}`)
  },
}

export const reviewerApi = {
  getPending(): Promise<UserReviewRequest[]> {
    return request('/api/admin/reviewer/pending')
  },
  approveKyc(userId: string): Promise<KycReviewItem> {
    return request(`/api/admin/reviewer/kyc/${userId}/approve`, { method: 'PATCH' })
  },
  rejectKyc(userId: string): Promise<KycReviewItem> {
    return request(`/api/admin/reviewer/kyc/${userId}/reject`, { method: 'PATCH' })
  },
  approveDocument(docId: string): Promise<ComplianceDocReviewItem> {
    return request(`/api/admin/reviewer/documents/${docId}/approve`, { method: 'PATCH' })
  },
  rejectDocument(docId: string): Promise<ComplianceDocReviewItem> {
    return request(`/api/admin/reviewer/documents/${docId}/reject`, { method: 'PATCH' })
  },
  getAllProperties(): Promise<PropertyReviewItem[]> {
    return request('/api/admin/reviewer/properties')
  },
  getPendingProperties(): Promise<PropertyReviewItem[]> {
    return request('/api/admin/reviewer/properties/pending')
  },
  approveProperty(id: string): Promise<PropertyReviewItem> {
    return request(`/api/admin/reviewer/properties/${id}/approve`, { method: 'PATCH' })
  },
  rejectProperty(id: string): Promise<PropertyReviewItem> {
    return request(`/api/admin/reviewer/properties/${id}/reject`, { method: 'PATCH' })
  },
}
