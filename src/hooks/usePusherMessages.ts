'use client';

import { useEffect, useCallback, useRef } from 'react';
import { getPusherClient, getConversationChannel, getUserNotificationChannel, PUSHER_EVENTS } from '@/lib/pusher';
import type { NewMessageEvent, MessagesReadEvent, ConversationUpdatedEvent } from '@/lib/pusher';

interface UsePusherMessagesOptions {
    userId?: string;
    conversationId?: string;
    onNewMessage?: (event: NewMessageEvent) => void;
    onMessagesRead?: (event: MessagesReadEvent) => void;
    onConversationUpdated?: (event: ConversationUpdatedEvent) => void;
}

export function usePusherMessages({
    userId,
    conversationId,
    onNewMessage,
    onMessagesRead,
    onConversationUpdated,
}: UsePusherMessagesOptions) {
    const subscribedChannelsRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        // Don't subscribe if no user ID
        if (!userId) return;

        const pusher = getPusherClient();
        const userChannel = getUserNotificationChannel(userId);

        // Subscribe to user notification channel
        if (!subscribedChannelsRef.current.has(userChannel)) {
            const channel = pusher.subscribe(userChannel);
            subscribedChannelsRef.current.add(userChannel);

            if (onConversationUpdated) {
                channel.bind(PUSHER_EVENTS.CONVERSATION_UPDATED, onConversationUpdated);
            }
        }

        return () => {
            // Cleanup on unmount
            if (subscribedChannelsRef.current.has(userChannel)) {
                pusher.unsubscribe(userChannel);
                subscribedChannelsRef.current.delete(userChannel);
            }
        };
    }, [userId, onConversationUpdated]);

    useEffect(() => {
        // Subscribe to conversation channel when selected
        if (!conversationId) return;

        const pusher = getPusherClient();
        const convChannel = getConversationChannel(conversationId);

        if (!subscribedChannelsRef.current.has(convChannel)) {
            const channel = pusher.subscribe(convChannel);
            subscribedChannelsRef.current.add(convChannel);

            if (onNewMessage) {
                channel.bind(PUSHER_EVENTS.NEW_MESSAGE, onNewMessage);
            }

            if (onMessagesRead) {
                channel.bind(PUSHER_EVENTS.MESSAGES_READ, onMessagesRead);
            }
        }

        return () => {
            // Cleanup conversation subscription when conversation changes
            if (subscribedChannelsRef.current.has(convChannel)) {
                pusher.unsubscribe(convChannel);
                subscribedChannelsRef.current.delete(convChannel);
            }
        };
    }, [conversationId, onNewMessage, onMessagesRead]);

    const unsubscribeAll = useCallback(() => {
        const pusher = getPusherClient();
        subscribedChannelsRef.current.forEach(channel => {
            pusher.unsubscribe(channel);
        });
        subscribedChannelsRef.current.clear();
    }, []);

    return { unsubscribeAll };
}
