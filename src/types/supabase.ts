export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          role: 'participant' | 'admin'
          cohort_year: number
          class_or_grade: string | null
          profile_picture_url: string | null
          bio: string | null
          created_at: string
        }
        Insert: {
          id: string
          full_name: string
          role?: 'participant' | 'admin'
          cohort_year: number
          class_or_grade?: string | null
          profile_picture_url?: string | null
          bio?: string | null
          created_at?: string
        }
        Update: {
          full_name?: string
          role?: 'participant' | 'admin'
          cohort_year?: number
          class_or_grade?: string | null
          profile_picture_url?: string | null
          bio?: string | null
        }
      }
      announcements: {
        Row: {
          id: string
          title: string
          content: string
          author_id: string
          is_pinned: boolean
          is_public: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          content: string
          author_id: string
          is_pinned?: boolean
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          content?: string
          is_pinned?: boolean
          is_public?: boolean
          updated_at?: string
        }
      }
      announcement_comments: {
        Row: {
          id: string
          announcement_id: string
          author_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          announcement_id: string
          author_id: string
          content: string
          created_at?: string
        }
        Update: {
          content?: string
        }
      }
      events: {
        Row: {
          id: string
          title: string
          description: string | null
          event_type: 'workshop' | 'guest_speaker' | 'deadline' | 'pitch_day' | 'other'
          event_date: string
          event_time: string | null
          location: string | null
          guest_speaker_name: string | null
          guest_speaker_bio: string | null
          guest_speaker_photo_url: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          event_type: 'workshop' | 'guest_speaker' | 'deadline' | 'pitch_day' | 'other'
          event_date: string
          event_time?: string | null
          location?: string | null
          guest_speaker_name?: string | null
          guest_speaker_bio?: string | null
          guest_speaker_photo_url?: string | null
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          description?: string | null
          event_type?: 'workshop' | 'guest_speaker' | 'deadline' | 'pitch_day' | 'other'
          event_date?: string
          event_time?: string | null
          location?: string | null
          guest_speaker_name?: string | null
          guest_speaker_bio?: string | null
          guest_speaker_photo_url?: string | null
          updated_at?: string
        }
      }
      roadmap_items: {
        Row: {
          id: string
          title: string
          description: string | null
          order_index: number
          target_date: string | null
          status: 'upcoming' | 'in_progress' | 'completed'
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          order_index: number
          target_date?: string | null
          status?: 'upcoming' | 'in_progress' | 'completed'
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          description?: string | null
          order_index?: number
          target_date?: string | null
          status?: 'upcoming' | 'in_progress' | 'completed'
          updated_at?: string
        }
      }
      submissions: {
        Row: {
          id: string
          participant_id: string
          title: string
          problem: string | null
          solution: string | null
          target_market: string | null
          reflection: string | null
          status: 'submitted' | 'reviewed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          participant_id: string
          title: string
          problem?: string | null
          solution?: string | null
          target_market?: string | null
          reflection?: string | null
          status?: 'submitted' | 'reviewed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          problem?: string | null
          solution?: string | null
          target_market?: string | null
          reflection?: string | null
          status?: 'submitted' | 'reviewed'
          updated_at?: string
        }
      }
      participant_notes: {
        Row: {
          id: string
          participant_id: string
          admin_id: string
          content: string
          visibility: 'private' | 'visible_to_participant'
          created_at: string
        }
        Insert: {
          id?: string
          participant_id: string
          admin_id: string
          content: string
          visibility?: 'private' | 'visible_to_participant'
          created_at?: string
        }
        Update: {
          content?: string
          visibility?: 'private' | 'visible_to_participant'
        }
      }
      contact_messages: {
        Row: {
          id: string
          name: string
          email: string
          message: string
          status: 'new' | 'replied'
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          message: string
          status?: 'new' | 'replied'
          created_at?: string
        }
        Update: {
          status?: 'new' | 'replied'
        }
      }
      handover_notes: {
        Row: {
          id: string
          author_id: string
          content: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          author_id: string
          content: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          content?: string
          updated_at?: string
        }
      }
      site_settings: {
        Row: {
          key: string
          value: string
          updated_at: string
        }
        Insert: {
          key: string
          value: string
          updated_at?: string
        }
        Update: {
          value?: string
          updated_at?: string
        }
      }
    }
  }
}
