import React, { useCallback, useEffect, useState } from "react";
import { messageService } from "../../services/messageService";

import ConversationList from "./components/ConversationList";
import ChatWindow from "./components/ChatWindow";

import "./Messages.css";

const COLORS = ["#dbeafe", "#fce7f3", "#dcfce7", "#fef3c7", "#ede9fe"];

// Same name always gets the same avatar colour
function colorFor(name = "") {
  let sum = 0;
  for (const letter of name) sum += letter.charCodeAt(0);
  return COLORS[sum % COLORS.length];
}

function initials(name = "") {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function clock(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Sidebar time: clock for today, "Yesterday", otherwise the date
function sidebarTime(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return clock(iso);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString([], { day: "numeric", month: "short" });
}

// WhatsApp needs digits only, with the country code.
// A plain 10 digit number is treated as an Indian number (+91).
function whatsappNumber(phone = "") {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return "91" + digits;
  return digits;
}

// Server conversation -> shape your components already expect
function toChat(c) {
  return {
    id: c.id,
    userId: c.userId,
    name: c.name,
    email: c.email,
    phone: c.phone,
    role: c.role || "Patient",
    avatar: initials(c.name),
    color: colorFor(c.name),
    online: false,
    unread: c.unread,
    time: sidebarTime(c.lastMessageAt),
    lastMessage: c.lastMessage ? (c.lastMessageMine ? "You: " : "") + c.lastMessage : "",
  };
}

function toMessage(m) {
  return {
    id: m.id,
    text: m.text,
    sender: m.mine ? "me" : "them",
    status: m.readAt ? "read" : "sent",
    createdAt: m.createdAt,
    time: clock(m.createdAt),
  };
}

const Messages = () => {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  // When on, every sent message also opens WhatsApp with the text ready to send
  const [alsoWhatsApp, setAlsoWhatsApp] = useState(false);

  // New Conversation Modal
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [newPatientName, setNewPatientName] = useState("");
  const [newError, setNewError] = useState("");

  // Load the sidebar list
  const loadChats = useCallback(async () => {
    try {
      const data = await messageService.getConversations();
      setChats(data.conversations.map(toChat));
    } catch (error) {
      console.log(error.message);
    }
  }, []);

  // Load messages of the open chat.
  // State changes only when something is actually new, so the
  // chat does not jump to the bottom every 5 seconds.
  const loadMessages = useCallback(async (id) => {
    try {
      const data = await messageService.getMessages(id);
      const fresh = data.messages.map(toMessage);

      setMessages((prev) => {
        const last = prev[prev.length - 1];
        const newLast = fresh[fresh.length - 1];

        if (
          prev.length === fresh.length &&
          last?.id === newLast?.id &&
          last?.status === newLast?.status
        ) {
          return prev;
        }
        return fresh;
      });
    } catch (error) {
      console.log(error.message);
    }
  }, []);

  // First load, then refresh the list every 5 seconds
  useEffect(() => {
    loadChats();
    const timer = setInterval(loadChats, 5000);
    return () => clearInterval(timer);
  }, [loadChats]);

  // When a chat is opened, load it and keep refreshing every 5 seconds
  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    loadMessages(activeChatId);
    const timer = setInterval(() => loadMessages(activeChatId), 5000);
    return () => clearInterval(timer);
  }, [activeChatId, loadMessages]);

  // The chat shown on the right side
  const baseChat = chats.find((chat) => chat.id === activeChatId);
  const activeChat = baseChat ? { ...baseChat, messages: messages } : null;

  // Select a conversation
  const selectChat = (id) => {
    if (id !== activeChatId) setMessages([]);
    setActiveChatId(id);
    setChats((prev) => prev.map((chat) => (chat.id === id ? { ...chat, unread: 0 } : chat)));
  };

  // Send a message: save it in the CRM, and optionally open WhatsApp
  const sendMessage = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || !activeChatId) return;

    if (alsoWhatsApp) {
      const number = whatsappNumber(baseChat?.phone);
      if (!number) {
        alert("This patient has no phone number saved, so WhatsApp cannot be opened.");
        return;
      }
      // Must open here, before any await, or the browser blocks the new tab
      window.open(
        "https://wa.me/" + number + "?text=" + encodeURIComponent(text),
        "_blank",
        "noopener,noreferrer"
      );
    }

    setMessage("");
    try {
      const data = await messageService.sendMessage(activeChatId, text);
      setMessages((prev) => [...prev, toMessage(data.message)]);
      loadChats();
    } catch (error) {
      setMessage(text);
      alert(error.message);
    }
  };

  const openNewMessage = () => {
    setNewPatientName("");
    setNewError("");
    setShowNewMessage(true);
  };

  const closeNewMessage = () => {
    setShowNewMessage(false);
    setNewPatientName("");
    setNewError("");
  };

  // Find the patient by name, then open (or create) the chat with them
  const createConversation = async (e) => {
    e.preventDefault();
    const name = newPatientName.trim();
    if (!name) return;

    try {
      const found = await messageService.searchContacts(name);
      if (found.contacts.length === 0) {
        setNewError("No patient found with that name.");
        return;
      }

      // Prefer an exact name match, otherwise take the first result
      const person =
        found.contacts.find((c) => c.name.toLowerCase() === name.toLowerCase()) ||
        found.contacts[0];

      const data = await messageService.startConversation(person._id);
      const chat = toChat(data.conversation);

      setChats((prev) => (prev.some((c) => c.id === chat.id) ? prev : [chat, ...prev]));
      setMessages([]);
      setActiveChatId(chat.id);
      closeNewMessage();
    } catch (error) {
      setNewError(error.message);
    }
  };

  return (
    <div className="messages-page" style={{ position: "relative" }}>
      {/* Page Heading */}
      <div className="messages-heading">
        <div>
          <h1>Messages</h1>
          <p>Communicate with your patients and healthcare team.</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              fontSize: "12px",
              color: "#64748b",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={alsoWhatsApp}
              onChange={(e) => setAlsoWhatsApp(e.target.checked)}
            />
            Also send on WhatsApp
          </label>

          <button className="new-message-btn" onClick={openNewMessage}>
            + New Message
          </button>
        </div>
      </div>

      {/* Main Messages Container */}
      <div className="messages-container">
        {/* Left Conversation Sidebar */}
        <ConversationList
          chats={chats}
          activeChatId={activeChatId}
          search={search}
          setSearch={setSearch}
          onSelectChat={selectChat}
          onNewMessage={openNewMessage}
        />

        {/* Right Chat Window */}
        <ChatWindow
          chat={activeChat}
          message={message}
          setMessage={setMessage}
          onSend={sendMessage}
        />
      </div>

      {/* NEW CONVERSATION MODAL */}
      {showNewMessage && (
        <div
          onClick={closeNewMessage}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 35, 60, 0.45)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
          }}
        >
          {/* Modal Content */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "420px",
              background: "#ffffff",
              borderRadius: "16px",
              padding: "25px",
              boxShadow: "0 15px 50px rgba(0,0,0,0.15)",
              boxSizing: "border-box",
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "25px",
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "19px",
                    fontWeight: 750,
                    color: "#172b4d",
                  }}
                >
                  New Conversation
                </h2>

                <p
                  style={{
                    margin: "7px 0 0",
                    fontSize: "12px",
                    color: "#94a3b8",
                  }}
                >
                  Start a conversation with a patient.
                </p>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={closeNewMessage}
                style={{
                  border: "none",
                  background: "#f1f5f9",
                  color: "#64748b",
                  width: "30px",
                  height: "30px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "20px",
                }}
              >
                ×
              </button>
            </div>

            {/* New Conversation Form */}
            <form onSubmit={createConversation}>
              <label
                style={{
                  display: "block",
                  marginBottom: "9px",
                  fontSize: "13px",
                  fontWeight: 650,
                  color: "#344563",
                }}
              >
                Patient Name
              </label>

              <input
                type="text"
                placeholder="Enter patient name..."
                value={newPatientName}
                onChange={(e) => {
                  setNewPatientName(e.target.value);
                  setNewError("");
                }}
                autoFocus
                required
                style={{
                  width: "100%",
                  padding: "12px",
                  boxSizing: "border-box",
                  border: "1px solid #e2e8f0",
                  borderRadius: "9px",
                  outline: "none",
                  fontSize: "13px",
                  color: "#334155",
                }}
              />

              {newError && (
                <p style={{ margin: "8px 0 0", fontSize: "12px", color: "#e11d48" }}>
                  {newError}
                </p>
              )}

              {/* Modal Actions */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "25px",
                }}
              >
                {/* Cancel */}
                <button
                  type="button"
                  onClick={closeNewMessage}
                  style={{
                    padding: "11px 16px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "9px",
                    background: "#ffffff",
                    color: "#64748b",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: 650,
                  }}
                >
                  Cancel
                </button>

                {/* Start Conversation */}
                <button
                  type="submit"
                  style={{
                    padding: "11px 16px",
                    border: "none",
                    borderRadius: "9px",
                    background: "#087bc1",
                    color: "#ffffff",
                    fontWeight: 650,
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  Start Conversation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;