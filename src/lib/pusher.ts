import Pusher from "pusher";
import PusherClient from "pusher-js";

// Server-side Pusher instance for triggering events
// Only use this in server actions/API routes
let pusherServerInstance: Pusher | null = null;

export function getPusherServer(): Pusher {
    if (!pusherServerInstance) {
        if (
            !process.env.PUSHER_APP_ID ||
            !process.env.NEXT_PUBLIC_PUSHER_KEY ||
            !process.env.PUSHER_SECRET ||
            !process.env.NEXT_PUBLIC_PUSHER_CLUSTER
        ) {
            throw new Error("Missing Pusher environment variables");
        }

        pusherServerInstance = new Pusher({
            appId: process.env.PUSHER_APP_ID,
            key: process.env.NEXT_PUBLIC_PUSHER_KEY,
            secret: process.env.PUSHER_SECRET,
            cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
            useTLS: true,
        });
    }

    return pusherServerInstance;
}

// Client-side Pusher instance for subscribing to events
// Only use this in client components
let pusherClientInstance: PusherClient | null = null;

export function getPusherClient(): PusherClient {
    if (typeof window === "undefined") {
        throw new Error("getPusherClient should only be called on the client");
    }

    if (!pusherClientInstance) {
        pusherClientInstance = new PusherClient(
            process.env.NEXT_PUBLIC_PUSHER_KEY!,
            {
                cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
            }
        );
    }

    return pusherClientInstance;
}

// Channel naming conventions
export function getConversationChannel(conversationId: string): string {
    return `conversation-${conversationId}`;
}

export function getUserNotificationChannel(userId: string): string {
    return `user-${userId}`;
}

// Event names
export const PUSHER_EVENTS = {
    NEW_MESSAGE: "new-message",
    MESSAGES_READ: "messages-read",
    TYPING_START: "typing-start",
    TYPING_STOP: "typing-stop",
    NEW_NOTIFICATION: "new-notification",
    CONVERSATION_UPDATED: "conversation-updated",
} as const;

// Message event payload type
export interface NewMessageEvent {
    id: string;
    conversationId: string;
    senderId: string;
    senderName: string;
    senderAvatar?: string;
    content: string;
    createdAt: Date;
}

export interface MessagesReadEvent {
    conversationId: string;
    readerId: string;
}

export interface TypingEvent {
    conversationId: string;
    userId: string;
    userName: string;
}

export interface ConversationUpdatedEvent {
    conversationId: string;
    lastMessage: string;
    lastMessageAt: Date;
    senderId: string;
}
