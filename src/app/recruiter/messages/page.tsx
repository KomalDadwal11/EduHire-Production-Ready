'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
    getConversations,
    getMessages,
    sendMessage,
    markMessagesAsRead
} from '@/app/actions/message.actions';
import { usePusherMessages } from '@/hooks/usePusherMessages';
import { getInitials } from '@/lib/constants';
import type { NewMessageEvent, MessagesReadEvent, ConversationUpdatedEvent } from '@/lib/pusher';
import {
    MessageSquare,
    Loader2,
    Send,
    Search,
    Wifi,
    WifiOff,
} from 'lucide-react';

interface Conversation {
    id: string;
    otherParticipant: {
        id: string;
        name: string;
        avatar?: string;
    };
    lastMessage?: string;
    lastMessageAt?: Date;
    unreadCount: number;
}

interface Message {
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

export default function RecruiterMessagesPage() {
    const { data: session, status: sessionStatus } = useSession();
    const [isLoading, setIsLoading] = useState(true);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Handle new real-time message
    const handleNewMessage = useCallback((event: NewMessageEvent) => {
        // Don't add if it's our own message (we already added it optimistically)
        if (event.senderId === session?.user?.id) return;

        const newMsg: Message = {
            id: event.id,
            conversationId: event.conversationId,
            senderId: event.senderId,
            senderName: event.senderName,
            senderAvatar: event.senderAvatar,
            content: event.content,
            read: false,
            createdAt: new Date(event.createdAt),
            isOwn: false,
        };

        setMessages(prev => [...prev, newMsg]);

        // Mark as read if this conversation is selected
        if (selectedConversation === event.conversationId) {
            markMessagesAsRead(event.conversationId);
        }
    }, [session?.user?.id, selectedConversation]);

    // Handle read receipts
    const handleMessagesRead = useCallback((event: MessagesReadEvent) => {
        if (event.readerId === session?.user?.id) return;

        setMessages(prev =>
            prev.map(m =>
                m.conversationId === event.conversationId && m.isOwn
                    ? { ...m, read: true }
                    : m
            )
        );
    }, [session?.user?.id]);

    // Handle conversation updates (for sidebar)
    const handleConversationUpdated = useCallback((event: ConversationUpdatedEvent) => {
        setConversations(prev =>
            prev.map(c =>
                c.id === event.conversationId
                    ? {
                        ...c,
                        lastMessage: event.lastMessage,
                        lastMessageAt: new Date(event.lastMessageAt),
                        unreadCount: selectedConversation === c.id ? 0 : c.unreadCount + 1,
                    }
                    : c
            ).sort((a, b) =>
                new Date(b.lastMessageAt || 0).getTime() - new Date(a.lastMessageAt || 0).getTime()
            )
        );
    }, [selectedConversation]);

    // Setup Pusher subscriptions
    usePusherMessages({
        userId: session?.user?.id,
        conversationId: selectedConversation || undefined,
        onNewMessage: handleNewMessage,
        onMessagesRead: handleMessagesRead,
        onConversationUpdated: handleConversationUpdated,
    });

    // Track connection status
    useEffect(() => {
        if (typeof window !== 'undefined' && session?.user?.id) {
            setIsConnected(true);
        }
    }, [session?.user?.id]);

    useEffect(() => {
        async function fetchConversations() {
            if (sessionStatus !== 'authenticated') return;

            setIsLoading(true);
            const result = await getConversations();

            if (result.success) {
                setConversations(result.data);
            }

            setIsLoading(false);
        }

        fetchConversations();
    }, [sessionStatus]);

    useEffect(() => {
        async function fetchMessages() {
            if (!selectedConversation) return;

            const result = await getMessages(selectedConversation);

            if (result.success) {
                setMessages(result.data);
                await markMessagesAsRead(selectedConversation);

                setConversations(prev =>
                    prev.map(c => c.id === selectedConversation ? { ...c, unreadCount: 0 } : c)
                );
            }
        }

        fetchMessages();
    }, [selectedConversation]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedConversation) return;

        const messageContent = newMessage.trim();
        setNewMessage('');
        setIsSending(true);

        // Optimistically add message
        const tempId = `temp-${Date.now()}`;
        const optimisticMessage: Message = {
            id: tempId,
            conversationId: selectedConversation,
            senderId: session?.user?.id || '',
            senderName: session?.user?.name || 'You',
            content: messageContent,
            read: false,
            createdAt: new Date(),
            isOwn: true,
        };

        setMessages(prev => [...prev, optimisticMessage]);

        const result = await sendMessage(selectedConversation, messageContent);

        if (result.success) {
            // Replace temp message with real one
            setMessages(prev =>
                prev.map(m => m.id === tempId ? { ...result.data, isOwn: true } : m)
            );

            // Update conversation in sidebar
            setConversations(prev =>
                prev.map(c => c.id === selectedConversation
                    ? { ...c, lastMessage: messageContent, lastMessageAt: new Date() }
                    : c
                )
            );
        } else {
            // Remove failed message
            setMessages(prev => prev.filter(m => m.id !== tempId));
            setNewMessage(messageContent); // Restore message
        }

        setIsSending(false);
    };

    const filteredConversations = conversations.filter(c =>
        c.otherParticipant.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const selectedConv = conversations.find(c => c.id === selectedConversation);

    if (sessionStatus === 'loading' || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!session?.user) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p>Please log in to view messages.</p>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-12rem)]">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Messages</h1>
                    <p className="text-muted-foreground mt-1">
                        Chat with educators
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {isConnected ? (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                            <Wifi className="h-3 w-3 mr-1" />
                            Live
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                            <WifiOff className="h-3 w-3 mr-1" />
                            Connecting...
                        </Badge>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100%-5rem)]">
                {/* Conversations List */}
                <Card className="lg:col-span-1 flex flex-col">
                    <CardHeader className="pb-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search conversations..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                    </CardHeader>
                    <ScrollArea className="flex-1">
                        <div className="p-2 space-y-1">
                            {filteredConversations.length > 0 ? (
                                filteredConversations.map((conv) => (
                                    <button
                                        key={conv.id}
                                        onClick={() => setSelectedConversation(conv.id)}
                                        className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left ${selectedConversation === conv.id
                                                ? 'bg-primary/10'
                                                : 'hover:bg-muted'
                                            }`}
                                    >
                                        <Avatar>
                                            <AvatarImage src={conv.otherParticipant.avatar} />
                                            <AvatarFallback>
                                                {getInitials(conv.otherParticipant.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <p className="font-medium truncate">
                                                    {conv.otherParticipant.name}
                                                </p>
                                                {conv.unreadCount > 0 && (
                                                    <span className="h-5 w-5 rounded-full bg-primary text-white text-xs flex items-center justify-center">
                                                        {conv.unreadCount}
                                                    </span>
                                                )}
                                            </div>
                                            {conv.lastMessage && (
                                                <p className="text-sm text-muted-foreground truncate">
                                                    {conv.lastMessage}
                                                </p>
                                            )}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                    <p className="text-sm">No conversations yet</p>
                                    <p className="text-xs mt-1">Start a conversation from an educator profile</p>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </Card>

                {/* Chat Area */}
                <Card className="lg:col-span-2 flex flex-col">
                    {selectedConv ? (
                        <>
                            <CardHeader className="border-b">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={selectedConv.otherParticipant.avatar} />
                                        <AvatarFallback>
                                            {getInitials(selectedConv.otherParticipant.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <CardTitle>{selectedConv.otherParticipant.name}</CardTitle>
                                </div>
                            </CardHeader>
                            <ScrollArea className="flex-1 p-4">
                                <div className="space-y-4">
                                    {messages.map((message) => (
                                        <div
                                            key={message.id}
                                            className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[70%] rounded-lg p-3 ${message.isOwn
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-muted'
                                                    }`}
                                            >
                                                <p className="text-sm">{message.content}</p>
                                                <div className={`flex items-center gap-1 mt-1 ${message.isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
                                                    }`}>
                                                    <span className="text-xs">
                                                        {new Date(message.createdAt).toLocaleTimeString([], {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </span>
                                                    {message.isOwn && message.read && (
                                                        <span className="text-xs">✓✓</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>
                            </ScrollArea>
                            <div className="p-4 border-t">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                                        disabled={isSending}
                                    />
                                    <Button
                                        onClick={handleSendMessage}
                                        disabled={!newMessage.trim() || isSending}
                                        className="gradient-primary"
                                    >
                                        {isSending ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Send className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-muted-foreground">
                            <div className="text-center">
                                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-medium">Select a conversation</p>
                                <p className="text-sm mt-1">Choose from your conversations to start chatting</p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
