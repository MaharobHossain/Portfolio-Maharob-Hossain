export interface AdminUser {
  id: number;
  email: string;
  full_name: string;
  is_admin: boolean;
  created_at: string;
}

export interface ProjectGalleryImage {
  id?: number;
  image_url: string;
  caption: string;
  display_order: number;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  cover_image: string;
  video_url: string;
  gallery_images: ProjectGalleryImage[];
  technologies: string[];
  github_url: string;
  live_demo_url: string;
  is_featured: boolean;
  show_on_home: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectPayload {
  title: string;
  slug?: string;
  short_description: string;
  full_description: string;
  cover_image?: string;
  video_url?: string;
  gallery_images?: ProjectGalleryImage[];
  technologies: string[];
  github_url?: string;
  live_demo_url?: string;
  is_featured: boolean;
  show_on_home: boolean;
  is_published: boolean;
  display_order: number;
}

export interface ServiceItem {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  icon_or_image: string;
  features: string[];
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServicePayload {
  title: string;
  slug?: string;
  short_description: string;
  full_description?: string;
  icon_or_image?: string;
  features: string[];
  is_published: boolean;
  display_order: number;
}

export interface Testimonial {
  id: number;
  client_name: string;
  client_designation: string;
  company_name: string;
  content: string;
  profile_image: string;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface TestimonialPayload {
  client_name: string;
  client_designation: string;
  company_name?: string;
  content: string;
  profile_image?: string;
  is_published: boolean;
  display_order: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  email_sent: boolean;
  created_at: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ChatMessageItem {
  id: number;
  sender: 'visitor' | 'ai' | 'admin';
  message: string;
  created_at: string;
}

export interface ChatSession {
  id: string;
  visitor_name: string;
  visitor_email: string;
  is_resolved: boolean;
  has_unread_visitor_message: boolean;
  created_at: string;
  updated_at: string;
  messages: ChatMessageItem[];
}

export interface ChatSessionSummary {
  id: string;
  visitor_name: string;
  visitor_email: string;
  is_resolved: boolean;
  has_unread_visitor_message: boolean;
  message_count: number;
  last_message: {
    sender: 'visitor' | 'ai' | 'admin';
    message: string;
    created_at: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_projects: number;
  published_projects: number;
  total_services: number;
  published_services: number;
  total_testimonials: number;
  published_testimonials: number;
  total_messages: number;
  unread_messages: number;
  total_chats: number;
  unread_chats: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface UploadResponse {
  url: string;
  public_id: string;
  storage: 'cloudinary' | 'local';
}

export interface ResumeDocument {
  has_cv: boolean;
  title: string;
  file_url: string;
  original_filename: string;
  file_format: string;
  storage: string;
  updated_at: string | null;
}

export type AnalyticsRange = 'today' | '7d' | 'month' | 'year';

export interface AnalyticsTimePoint {
  key: string;
  label: string;
  full_label: string;
  visitors: number;
  page_views: number;
}

export interface AnalyticsPageMetric {
  path: string;
  views: number;
  visitors: number;
}

export interface AnalyticsClickMetric {
  label: string;
  target_path: string;
  clicks: number;
}

export interface AnalyticsDimensionMetric {
  name: string;
  visitors: number;
}

export interface AnalyticsSystemMetric {
  name: string;
  kind: 'Browser' | 'Operating system';
  visitors: number;
}

export interface AnalyticsReport {
  range: AnalyticsRange;
  summary: {
    online_now: number;
    visitors: number;
    new_visitors: number;
    page_views: number;
    visits: number;
    clicks: number;
    avg_visit_seconds: number;
    bounce_rate: number;
  };
  visitors_over_time: AnalyticsTimePoint[];
  most_viewed_pages: AnalyticsPageMetric[];
  most_clicked: AnalyticsClickMetric[];
  traffic_sources: AnalyticsDimensionMetric[];
  locations: AnalyticsDimensionMetric[];
  devices: AnalyticsDimensionMetric[];
  browsers_and_systems: AnalyticsSystemMetric[];
}
