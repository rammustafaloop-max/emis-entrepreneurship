export type UserRole = 'participant' | 'admin'

export type AnnouncementCommentVisibility = 'public'
export type ParticipantNoteVisibility = 'private' | 'visible_to_participant'
export type EventType = 'workshop' | 'guest_speaker' | 'deadline' | 'pitch_day' | 'other'
export type RoadmapStatus = 'upcoming' | 'in_progress' | 'completed'
export type SubmissionStatus = 'submitted' | 'reviewed'
export type ContactStatus = 'new' | 'replied'

export interface Profile {
  id: string
  full_name: string
  role: UserRole
  cohort_year: number
  class_or_grade: string | null
  profile_picture_url: string | null
  bio: string | null
  created_at: string
  // Future: team_id can be added here for team formation (v2)
  // Future: points or badge_ids can be added here for a gamification/badges system (v2)
}

export interface Announcement {
  id: string
  title: string
  content: string
  author_id: string
  is_pinned: boolean
  is_public: boolean
  created_at: string
  updated_at: string
  author?: Profile
}

export interface AnnouncementComment {
  id: string
  announcement_id: string
  author_id: string
  content: string
  created_at: string
  author?: Profile
  // Future: upvotes field + votes join table can be added here for peer voting on ideas (v2)
}

export interface Event {
  id: string
  title: string
  description: string | null
  event_type: EventType
  event_date: string
  event_time: string | null
  location: string | null
  guest_speaker_name: string | null
  guest_speaker_bio: string | null
  guest_speaker_photo_url: string | null
  created_by: string
  created_at: string
  updated_at: string
  // Future: capacity + waitlist_enabled fields can be added here for event waitlists (v2)
}

export interface RoadmapItem {
  id: string
  title: string
  description: string | null
  order_index: number
  target_date: string | null
  status: RoadmapStatus
  created_by: string
  created_at: string
  updated_at: string
}

export interface Submission {
  id: string
  participant_id: string
  title: string
  problem: string | null
  solution: string | null
  target_market: string | null
  reflection: string | null
  status: SubmissionStatus
  created_at: string
  updated_at: string
  // Future: file upload support can attach here (v2)
  // Future: certificate_url can be stored here once PDF certificate generation is added (v2)
  participant?: Profile
}

export interface ParticipantNote {
  id: string
  participant_id: string
  admin_id: string
  content: string
  visibility: ParticipantNoteVisibility
  created_at: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  message: string
  status: ContactStatus
  created_at: string
}

export interface HandoverNote {
  id: string
  author_id: string
  content: string
  created_at: string
  updated_at: string
}

export interface SiteSetting {
  key: string
  value: string
  updated_at: string
}
