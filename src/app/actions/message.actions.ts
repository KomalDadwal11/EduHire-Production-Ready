"use server";

import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/db";
import {
    User,
    Conversation,
    Message,
    Notification,
} from "@/models";
import { Types } from "mongoose";
import {
    getPusherServer,
    getConversationChannel,
    getUserNotificationChannel,
    PUSHER_EVENTS,
    type NewMessageEvent,
    type MessagesReadEvent,
    type ConversationUpdatedEvent,
} from "@/lib/pusher";

// ============================================================================
// TYPES
// ============================================================================

export type ActionResult<T = void> =
    | { success: true; data: T }
    | { success: false; error: string };

export interface ConversationData {
    id: string;
    participants: Array<{
        id: string;
        name: string;
        avatar?: string;
    }>;
    otherParticipant: {
        id: string;
        name: string;
        avatar?: string;
    };
    lastMessage?: string;
    lastMessageAt?: Date;
    unreadCount: number;
}

export interface MessageData {
    id: string;
    conversationId: string;
    senderId: string;
    senderName: string;
    senderAvatar?: string;
    content: string;
    read: boolean;
    createdAt: Date;
    isOwn: boolean;
}

// ============================================================================
// CONVERSATION ACTIONS
// ============================================================================

export async function getConversations(): Promise<ActionResult<ConversationData[]>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const userId = new Types.ObjectId(session.user.id);

        const conversations = await Conversation.find({
            participants: userId
        })
            .populate("participants", "name avatar")
            .sort({ lastMessageAt: -1 })
            .lean();

        // Get unread counts for each conversation
        const conversationsWithUnread = await Promise.all(
            conversations.map(async (conv: any) => {
                const unreadCount = await Message.countDocuments({
                    conversationId: conv._id,
                    senderId: { $ne: userId },
                    read: false,
                });

                const otherParticipant = conv.participants.find(
                    (p: any) => p._id.toString() !== session.user.id
                );

                return {
                    id: conv._id.toString(),
                    participants: conv.participants.map((p: any) => ({
                        id: p._id.toString(),
                        name: p.name,
                        avatar: p.avatar,
                    })),
                    otherParticipant: {
                        id: otherParticipant?._id?.toString() || "",
                        name: otherParticipant?.name || "Unknown",
                        avatar: otherParticipant?.avatar,
                    },
                    lastMessage: conv.lastMessage,
                    lastMessageAt: conv.lastMessageAt,
                    unreadCount,
                };
            })
        );

        return { success: true, data: conversationsWithUnread };
    } catch (error) {
        console.error("getConversations error:", error);
        return { success: false, error: "Failed to fetch conversations" };
    }
}

export async function getOrCreateConversation(otherUserId: string): Promise<ActionResult<{ conversationId: string }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (session.user.id === otherUserId) {
            return { success: false, error: "Cannot message yourself" };
        }

        await connectToDatabase();

        const userId = new Types.ObjectId(session.user.id);
        const otherUserObjectId = new Types.ObjectId(otherUserId);

        // Check if other user exists
        const otherUser = await User.findById(otherUserId);
        if (!otherUser) {
            return { success: false, error: "User not found" };
        }

        // Find existing conversation
        let conversation = await Conversation.findOne({
            participants: { $all: [userId, otherUserObjectId], $size: 2 }
        });

        if (!conversation) {
            // Create new conversation
            conversation = await Conversation.create({
                participants: [userId, otherUserObjectId],
            });
        }

        return { success: true, data: { conversationId: conversation._id.toString() } };
    } catch (error) {
        console.error("getOrCreateConversation error:", error);
        return { success: false, error: "Failed to get/create conversation" };
    }
}

// ============================================================================
// MESSAGE ACTIONS
// ============================================================================

export async function getMessages(conversationId: string, options?: {
    limit?: number;
    before?: string; // Message ID for pagination
}): Promise<ActionResult<MessageData[]>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const userId = new Types.ObjectId(session.user.id);

        // Verify user is part of conversation
        const conversation = await Conversation.findOne({
            _id: new Types.ObjectId(conversationId),
            participants: userId,
        });

        if (!conversation) {
            return { success: false, error: "Conversation not found" };
        }

        const limit = options?.limit || 50;
        const query: Record<string, unknown> = { conversationId: conversation._id };

        if (options?.before) {
            query._id = { $lt: new Types.ObjectId(options.before) };
        }

        const messages = await Message.find(query)
            .populate("senderId", "name avatar")
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        const formattedMessages: MessageData[] = messages.map((m: any) => ({
            id: m._id.toString(),
            conversationId: m.conversationId.toString(),
            senderId: m.senderId?._id?.toString() || "",
            senderName: m.senderId?.name || "Unknown",
            senderAvatar: m.senderId?.avatar,
            content: m.content,
            read: m.read,
            createdAt: m.createdAt,
            isOwn: m.senderId?._id?.toString() === session.user.id,
        })).reverse(); // Reverse to get chronological order

        return { success: true, data: formattedMessages };
    } catch (error) {
        console.error("getMessages error:", error);
        return { success: false, error: "Failed to fetch messages" };
    }
}

export async function sendMessage(conversationId: string, content: string): Promise<ActionResult<MessageData>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        if (!content.trim()) {
            return { success: false, error: "Message content is required" };
        }

        await connectToDatabase();

        const userId = new Types.ObjectId(session.user.id);
        const convId = new Types.ObjectId(conversationId);

        // Verify user is part of conversation
        const conversation = await Conversation.findOne({
            _id: convId,
            participants: userId,
        });

        if (!conversation) {
            return { success: false, error: "Conversation not found" };
        }

        // Create message
        const message = await Message.create({
            conversationId: convId,
            senderId: userId,
            content: content.trim(),
            read: false,
        });

        // Update conversation's last message
        conversation.lastMessage = content.trim().substring(0, 100);
        conversation.lastMessageAt = new Date();
        await conversation.save();

        // Get sender info
        const sender = await User.findById(userId).select("name avatar").lean();

        // Notify other participants
        const otherParticipants = conversation.participants.filter(
            (p) => p.toString() !== session.user.id
        );

        for (const participantId of otherParticipants) {
            await Notification.create({
                userId: participantId,
                type: "new_message",
                title: "New Message",
                message: `${sender?.name || "Someone"}: ${content.substring(0, 50)}...`,
                link: `/messages?conversation=${conversationId}`,
            });
        }

        // Trigger Pusher real-time events
        try {
            const pusher = getPusherServer();

            // Notify conversation channel of new message
            const newMessageEvent: NewMessageEvent = {
                id: message._id.toString(),
                conversationId: conversationId,
                senderId: userId.toString(),
                senderName: sender?.name || "Unknown",
                senderAvatar: sender?.avatar,
                content: message.content,
                createdAt: message.createdAt,
            };

            await pusher.trigger(
                getConversationChannel(conversationId),
                PUSHER_EVENTS.NEW_MESSAGE,
                newMessageEvent
            );

            // Notify other participants of conversation update
            const conversationUpdateEvent: ConversationUpdatedEvent = {
                conversationId: conversationId,
                lastMessage: content.trim().substring(0, 100),
                lastMessageAt: new Date(),
                senderId: userId.toString(),
            };

            for (const participantId of otherParticipants) {
                await pusher.trigger(
                    getUserNotificationChannel(participantId.toString()),
                    PUSHER_EVENTS.CONVERSATION_UPDATED,
                    conversationUpdateEvent
                );
            }
        } catch (pusherError) {
            // Log but don't fail the request if Pusher fails
            console.error("Pusher trigger error:", pusherError);
        }

        return {
            success: true,
            data: {
                id: message._id.toString(),
                conversationId: message.conversationId.toString(),
                senderId: userId.toString(),
                senderName: sender?.name || "You",
                senderAvatar: sender?.avatar,
                content: message.content,
                read: message.read,
                createdAt: message.createdAt,
                isOwn: true,
            }
        };
    } catch (error) {
        console.error("sendMessage error:", error);
        return { success: false, error: "Failed to send message" };
    }
}

export async function markMessagesAsRead(conversationId: string): Promise<ActionResult<{ updated: boolean }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const userId = new Types.ObjectId(session.user.id);
        const convId = new Types.ObjectId(conversationId);

        // Verify user is part of conversation
        const conversation = await Conversation.findOne({
            _id: convId,
            participants: userId,
        });

        if (!conversation) {
            return { success: false, error: "Conversation not found" };
        }

        // Mark all messages from others as read
        await Message.updateMany(
            {
                conversationId: convId,
                senderId: { $ne: userId },
                read: false,
            },
            { $set: { read: true } }
        );

        // Trigger Pusher real-time read receipt
        try {
            const pusher = getPusherServer();
            const readEvent: MessagesReadEvent = {
                conversationId: conversationId,
                readerId: session.user.id,
            };

            await pusher.trigger(
                getConversationChannel(conversationId),
                PUSHER_EVENTS.MESSAGES_READ,
                readEvent
            );
        } catch (pusherError) {
            console.error("Pusher trigger error:", pusherError);
        }

        return { success: true, data: { updated: true } };
    } catch (error) {
        console.error("markMessagesAsRead error:", error);
        return { success: false, error: "Failed to mark messages as read" };
    }
}

export async function getUnreadMessageCount(): Promise<ActionResult<{ count: number }>> {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { success: false, error: "Not authenticated" };
        }

        await connectToDatabase();

        const userId = new Types.ObjectId(session.user.id);

        // Get all user's conversations
        const conversations = await Conversation.find({
            participants: userId
        }).select("_id").lean();

        const conversationIds = conversations.map(c => c._id);

        // Count unread messages
        const count = await Message.countDocuments({
            conversationId: { $in: conversationIds },
            senderId: { $ne: userId },
            read: false,
        });

        return { success: true, data: { count } };
    } catch (error) {
        console.error("getUnreadMessageCount error:", error);
        return { success: false, error: "Failed to get unread count" };
    }
}
