// ── Admin operators ───────────────────────────────────────
export type AdminRole   = 'SUPER_ADMIN' | 'ADMIN' | 'REVIEWER'
export type AdminStatus = 'ACTIVE' | 'SUSPENDED'

export interface AdminMember {
  id:         string
  full_name:  string
  email:      string
  role:       AdminRole
  status:     AdminStatus
  created_at: string
}

export interface CreateAdminPayload {
  full_name: string
  email:     string
  role:      AdminRole
  password:  string
}

/** POST /api/auth/admin/login — snake_case (Jackson SNAKE_CASE global strategy) */
export interface AdminAuthResponse {
  access_token: string
  token_type:   string
  expires_in:   number
}

// ── Reviewer queue ────────────────────────────────────────
export interface KycReviewItem {
  id:           string
  user_id:      string
  front_key:    string
  rear_key:     string
  selfie_key:   string
  status:       string
  submitted_at: string
}

export interface ComplianceDocReviewItem {
  id:           string
  user_id:      string
  type:         string
  key:          string
  issued_at:    string | null
  expires_at:   string | null
  status:       string
  submitted_at: string
}

export interface UserReviewRequest {
  user_id:       string
  full_name:     string
  email:         string
  pending_count: number
  kyc:           KycReviewItem | null
  documents:     ComplianceDocReviewItem[]
}

// ── Property review ───────────────────────────────────────
export interface PropertyReviewItem {
  id:                    string
  landlord_id:           string
  status:                string
  title:                 string | null
  city:                  string | null
  neighborhood:          string | null
  address:               string | null
  type:                  PropertyType | null
  area:                  number | null
  area_unit:             string | null
  bedrooms:              number | null
  bathrooms:             number | null
  floor:                 number | null
  monthly_rent:          number | null
  currency:              string | null
  photo_urls:            string[]
  description:           string | null
  missing_publish_fields: string[]
  created_at:            string
}

// ── Property attribute configs ────────────────────────────
export type PropertyType     = 'APARTMENT' | 'HOUSE' | 'PARKING' | 'ROOM'
export type AttributeCategory = 'AMENITY' | 'SERVICE' | 'FEATURE'

export interface PropertyAttributeConfig {
  id:            string
  property_type: PropertyType
  category:      AttributeCategory
  display_name:  string
  enabled:       boolean
  created_by:    string
  created_at:    string
}

export interface CreatePropertyAttributeConfigPayload {
  property_type: PropertyType
  category:      AttributeCategory
  display_name:  string
}

// ── Compliance doc configs ────────────────────────────────
export interface ComplianceDocConfig {
  id:           string
  country_code: string
  type_code:    string
  display_name: string
}

export interface CreateComplianceDocConfigPayload {
  country_code: string
  type_code:    string
  display_name: string
}
