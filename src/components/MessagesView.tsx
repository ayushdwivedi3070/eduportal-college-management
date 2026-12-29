import React, { useMemo, useState } from 'react';
import { Loader2, MessageSquarePlus, Send } from 'lucide-react';
import { api } from '../lib/api';
import { MessageRecord, User } from '../types';
import { Modal } from './Modal';

interface MessagesViewProps {
  currentUser: User;
  contacts: User[];
  messages: MessageRecord[];
  onRefresh: () => void;
}

export function MessagesView({ currentUser, contacts, messages, onRefresh }: MessagesViewProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => contacts[0]?.id || '');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);

  const filteredContacts = useMemo(
    () =>
      contacts.filter(
        (c) =>
          c.id !== currentUser.id &&
          (c.full_name.toLowerCase().includes(search.toLowerCase()) ||
            c.email.toLowerCase().includes(search.toLowerCase()) ||
            c.role.toLowerCase().includes(search.toLowerCase()))
      ),
    [contacts, currentUser.id, search]
  );

  const activePartner = contacts.find((c) => c.id === selectedId) || filteredContacts[0];

  const thread = useMemo(() => {
    if (!activePartner) return [];
    return messages.filter(
      (m) =>
        (m.sender_id === currentUser.id && m.receiver_id === activePartner.id) ||
        (m.sender_id === activePartner.id && m.receiver_id === currentUser.id)
    );
  }, [messages, currentUser.id, activePartner]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePartner || !draft.trim() || sending) return;
    setSending(true);
    try {
      await api('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ receiver_id: activePartner.id, content: draft.trim() }),
      });
      setDraft('');
      onRefresh();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {currentUser.role === 'student'
              ? 'Ask queries directly to your teachers and administrators'
              : 'Communicate with students and faculty'}
          </p>
        </div>
        <button type="button" onClick={() => setNewChatOpen(true)} className="btn-primary">
          <MessageSquarePlus className="h-4 w-4" />
          New Message
        </button>
      </div>

      <div className="card grid min-h-[480px] overflow-hidden md:grid-cols-3">
        {/* Conversation List */}
        <div className="border-b border-[var(--border-subtle)] p-3 md:border-r md:border-b-0">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="input-field mb-3"
          />
          <ul className="max-h-[400px] space-y-1 overflow-y-auto">
            {filteredContacts.map((c) => {
              const active = activePartner?.id === c.id;
              const lastMsg = messages
                .filter(
                  (m) =>
                    (m.sender_id === currentUser.id && m.receiver_id === c.id) ||
                    (m.sender_id === c.id && m.receiver_id === currentUser.id)
                )
                .at(-1);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full rounded-xl p-2.5 text-left transition ${
                      active ? 'bg-[var(--brand-soft)]' : 'hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{c.full_name}</span>
                      <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] capitalize text-[var(--text-secondary)]">
                        {c.role}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      {lastMsg ? lastMsg.content : c.subject || c.branch || c.email}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Thread */}
        <div className="flex flex-col justify-between md:col-span-2">
          {activePartner ? (
            <>
              <div className="border-b border-[var(--border-subtle)] px-4 py-3">
                <div className="text-sm font-bold">{activePartner.full_name}</div>
                <div className="text-xs capitalize text-[var(--text-secondary)]">
                  {activePartner.role} • {activePartner.email}
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-4" style={{ maxHeight: 360 }}>
                {thread.length === 0 ? (
                  <p className="text-center text-sm text-[var(--text-secondary)]">
                    No messages yet. Start the conversation below!
                  </p>
                ) : (
                  thread.map((m) => {
                    const mine = m.sender_id === currentUser.id;
                    return (
                      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm ${
                            mine
                              ? 'bg-[var(--brand)] text-white'
                              : 'bg-[var(--surface-muted)] text-[var(--text-primary)]'
                          }`}
                        >
                          <p>{m.content}</p>
                          <div className={`mt-1 text-[10px] ${mine ? 'text-white/75' : 'text-[var(--text-secondary)]'}`}>
                            {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 border-t border-[var(--border-subtle)] p-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activePartner.full_name}...`}
                  className="input-field"
                />
                <button type="submit" disabled={sending || !draft.trim()} className="btn-primary shrink-0">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {sending ? 'Sending...' : 'Send'}
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-[var(--text-secondary)]">
              Select a contact to start messaging.
            </div>
          )}
        </div>
      </div>

      <Modal open={newChatOpen} onClose={() => setNewChatOpen(false)} title="Start New Conversation">
        <ul className="space-y-1.5">
          {contacts
            .filter((c) => c.id !== currentUser.id)
            .map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(c.id);
                    setNewChatOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-[var(--surface-muted)]"
                >
                  <div>
                    <div className="font-semibold">{c.full_name}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{c.email}</div>
                  </div>
                  <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-medium capitalize text-[var(--brand)]">
                    {c.role}
                  </span>
                </button>
              </li>
            ))}
        </ul>
      </Modal>
    </div>
  );
}
