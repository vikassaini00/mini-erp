  // src/lib/types/communication.ts
  // This is the single, consolidated source of truth for all communication-related types.

  // ====================================================================
  // GENERIC & SHARED TYPES
  // ====================================================================


  /**
   * A reusable state object for server actions, compatible with React's useActionState.
   */
  export interface ActionState {
    success: boolean;
    message?: string;
    errors?: Record<string, string[]>;
  }

  /**
   * The standard response shape for any paginated data fetch.
   */
  export interface PaginatedBroadcastsResponse {
    broadcasts: BroadcastSummary[];
    totalPages: number;
  }


  /**
   * A standardized way to represent the logged-in user's identity.
   */
  export type UserIdentity = {
    /** The primary key from the user's profile table (e.g., staff_id, parent_id). */
    id: string; 
    /** The user's role within the application. */
    role: 'admin' | 'teacher' | 'parent' | 'staff'; 
    /** The user's unique identifier from the Supabase auth.users table. */
    authUserId: string;
  };

  // ====================================================================
  // RAW DATABASE ROW TYPES
  // ====================================================================

  /**
   * The raw data shape from the 'broadcasts' table when joined with 'staff'.
   */
  export type BroadcastRow = {
    id: string;
    title: string;
    sent_at: string;
    staff: { first_name: string; last_name: string }[] | null;
    // Raw fields that will be mapped to the details type
    content: string;
    recipient_count: number;
    sent_to_groups: string[];
    sent_to_group_ids?: string[];
    attachment_url?: string | null;
    attachment_name?: string | null;
  };

  // ====================================================================
  // BROADCAST-SPECIFIC TYPES
  // ====================================================================

  /**
   * A simplified summary of a broadcast, used for list views.
   */
  export interface BroadcastSummary {
    id: string;
    title: string;
    sent_by_name: string;
    sent_at: string;
    recipient_count?: number; // Optional, may not be present in all summaries
    
  }

  /**
   * The full, detailed view of a single broadcast message.
   * This is the primary, authoritative definition.
   */
  export interface BroadcastDetails extends BroadcastSummary {
    content: string;
    recipient_count: number;
    sent_to_groups: string[];
    sent_to_group_ids: string[];
    attachment_url: string | null;
    attachment_name: string | null;
  }
  export type PaginatedBroadcastRow = {
    id: string;
    title: string;
    sent_at: string;
    staff: { first_name: string; last_name: string }[] | null;
  };
  /**
   * The data structure used for the "New/Edit Broadcast" modal form.
   * This was previously named BroadcastCorrectionData.
   */
  export interface BroadcastFormData {
    id?: string;
    subject: string;
    content: string;
    recipientIds: string[];
    attachment_url: string | null;
    attachment_name: string | null;
  }

  /**
   * Legacy type used by the old BroadcastHistoryClient component.
   * It is now an alias for the more accurate BroadcastDetails.
   * @deprecated Consider migrating any components using this to use BroadcastDetails directly.
   */
  export type BroadcastHistoryItem = BroadcastDetails;

  /**
   * Legacy type from an older version of the fetch actions.
   * @deprecated This can likely be removed. Use BroadcastDetails instead.
   */
  export interface BroadcastMessage {
    id: string;
    title: string;
    content: string;
    sent_at: string;
  }

  // ====================================================================
  // CONVERSATION & MESSAGING TYPES
  // ====================================================================

  /**
   * Defines a single message within a conversation.
   */
  export interface Message {
    id: string;
    content: string;
    created_at: string;
    sender_staff_id: string | null;
    sender_parent_id: string | null;
    sender: {
      id: string;
      name: string;
      type: 'staff' | 'parent';
      avatar_url?: string | null;
    };
  }

  /**
   * Defines a conversation summary for list views.
   */
  export interface ConversationSummary {
    conversation_id: string;
    subject: string;
    last_reply_at: string;
    last_message_preview?: string;
    participant_name: string;
    participant_avatar_url?: string | null;
    has_unread: boolean;
  }

  /**
   * The shape of data needed for the main Teacher Communication page.
   */
  export type TeacherCommunicationPageData = {
    conversations: {
      conversation_id: string;
    }[];
    recipients: {
      parents: { id: string; name: string }[];
      staff: { id: string; name: string }[];
    };
    broadcasts: BroadcastSummary[];
  };

  // ====================================================================
  // RECIPIENT & DROPDOWN OPTION TYPES
  // ====================================================================

  /**
   * A generic type for a selectable recipient in a list or dropdown.
   * This is the primary, authoritative definition.
   */
  export interface RecipientOption {
    id: string;
    name: string;
    type: 'group' | 'parent' | 'staff';
  }

  /**
   * A specific type for teacher options in a dropdown.
   */
  export interface TeacherOption {
      id: string;
      name: string;
  }

  // ====================================================================
  // FORM STATE TYPES
  // ====================================================================

  /**
   * The state for the parent-to-teacher message form.
   */
  export interface ParentMessageFormState {
    success: boolean;
    message?: string;
    errors?: {
      recipient?: string[];
      subject?: string[];
      content?: string[];
    };
  }

  // ====================================================================
  // NOTIFICATION TYPES
  // ====================================================================

  /**
   * A summary of a notification item, often shown in a dropdown.
   */
  export interface BroadcastNotificationItem {
    id: string;
    title: string;
    message: string;
    created_at: string;
    link_to: string | null;
  }

  // This is the single, correct definition for your recipient data.
  // It does NOT include `classes`.
  export interface ParentRecipient { 
    id: string;
    name: string; 
  }
  export interface StaffRecipient { 
    id: string;
    name: string; 
    role: string; 
  }
  export interface RecipientData {
    parents: ParentRecipient[];
    staff: StaffRecipient[];
  }

  export interface Recipient {
    id: string;
    name: string;
    type: 'group' | 'parent' | 'staff'; // Now includes all needed types
    avatarUrl?: string | null;
  }

  export interface BroadcastCorrectionData {
    id: string;
    title: string;
    content: string;
    subject: string; // Was missing
    recipientGroups: string[];
    recipientIds: string[]; // Was missing
    attachment_url: string | null; // Was missing
    attachment_name: string | null; // Was missing
  }
  /**
 * Represents a targeted notification for a specific user (e.g., a direct message, a fee reminder).
 * This matches the output of `fetchUserNotificationsByIdAndRole`.
 */
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  link_to: string | null;
  created_at: string; // ISO string
  is_read: boolean;
  type: string;
}

/**
 * Represents a school-wide broadcast notification.
 * This matches the output of `fetchBroadcastNotificationsAction`.
 */
export interface BroadcastNotificationItem {
  id: string;
  title: string;
  message: string;
  created_at: string; // ISO string
  link_to: string | null;
}

/**
 * The complete data structure for the Teacher Communication Dashboard.
 */
export interface TeacherCommunicationData {
  directNotifications: NotificationItem[];
  broadcastNotifications: BroadcastNotificationItem[];
}