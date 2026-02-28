// ─── Shared TypeScript types ────────────────────────────────

export type UserRole = "clipper" | "admin";
export type ClipStatus = "pending" | "accepted" | "rejected";
export type Platform = "youtube" | "tiktok" | "instagram";

export interface User {
    id: string;
    email: string;
    displayName: string;
    role: UserRole;
    avatarUrl: string | null;
    createdAt: string;
}

export interface Clip {
    id: string;
    url: string;
    platform: Platform;
    platformVideoId: string;
    title: string | null;
    thumbnailUrl: string | null;
    status: ClipStatus;
    currentViews: number;
    submittedAt: string;
    updatedAt: string;
    submitter?: {
        displayName: string;
        avatarUrl: string | null;
    };
    rejectionReason?: string | null;
}

export interface DailySnapshot {
    id: string;
    clipId: string;
    viewCount: number;
    delta: number;
    capturedAt: string;
}

export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    details?: unknown;
}
