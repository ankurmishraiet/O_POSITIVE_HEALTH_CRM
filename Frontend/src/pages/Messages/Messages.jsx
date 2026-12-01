
import React, { useMemo, useState } from "react";

import ConversationList from "./components/ConversationList";
import ChatWindow from "./components/ChatWindow";

import "./Messages.css";

const initialChats = [
  {
    id: 1,
    name: "Aarav Sharma",
    role: "Patient",
    avatar: "AS",
    color: "#dbeafe",
    online: true,
    unread: 2,
    time: "10:45 AM",
    lastMessage: "Doctor, my reports are ready.",
    messages: [
      {
        id: 1,
        text: "Hello Doctor!",
        time: "10:30 AM",
        sender: "them",
      },
      {
        id: 2,
        text: "I wanted to discuss my recent blood test reports.",
        time: "10:32 AM",
        sender: "them",
      },
      {
        id: 3,
        text: "Sure, please share your reports.",
        time: "10:40 AM",
        sender: "me",
      },
      {
        id: 4,
        text: "Doctor, my reports are ready.",
        time: "10:45 AM",
        sender: "them",
      },
    ],
  },
  {
    id: 2,
    name: "Priya Verma",
    role: "Patient",
    avatar: "PV",
    color: "#fce7f3",
    online: true,
    unread: 0,
    time: "09:30 AM",
    lastMessage: "Thank you for your guidance.",
    messages: [
      {
        id: 1,
        text: "Good morning Doctor.",
        time: "09:15 AM",
        sender: "them",
      },
      {
        id: 2,
        text: "Good morning Priya. How are you feeling?",
        time: "09:20 AM",
        sender: "me",
      },
      {
        id: 3,
        text: "Thank you for your guidance.",
        time: "09:30 AM",
        sender: "them",
      },
    ],
  },
  {
    id: 3,
    name: "Rahul Mehta",
    role: "Patient",
    avatar: "RM",
    color: "#dcfce7",
    online: false,
    unread: 0,
    time: "Yesterday",
    lastMessage: "Appointment confirmed.",
    messages: [
      {
        id: 1,
        text: "Is my appointment confirmed?",
        time: "Yesterday",
        sender: "them",
      },
      {
        id: 2,
        text: "Yes, your appointment is confirmed.",
        time: "Yesterday",
        sender: "me",
      },
    ],
  },
];

const Messages = () => {
  const [chats, setChats] = useState(initialChats);

  const [activeChatId, setActiveChatId] = useState(1);

  const [search, setSearch] = useState("");

  const [message, setMessage] = useState("");

  // New Conversation Modal States
  const [showNewMessage, setShowNewMessage] = useState(false);

  const [newPatientName, setNewPatientName] = useState("");

  // Active Conversation
  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  );

  // Search Conversations
  const filteredChats = useMemo(() => {
    return chats.filter((chat) =>
      chat.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [chats, search]);

  // Select Conversation
  const selectChat = (id) => {
    setActiveChatId(id);

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === id
          ? { ...chat, unread: 0 }
          : chat
      )
    );
  };

  // Send Message
  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim() || !activeChat) return;

    const newMessage = {
      id: Date.now(),
      text: message.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      sender: "me",
      createdAt: new Date().toISOString(),
    };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChatId
          ? {
              ...chat,
              messages: [...chat.messages, newMessage],
              lastMessage: newMessage.text,
              time: newMessage.time,
            }
          : chat
      )
    );

    setMessage("");
  };

  // Open New Conversation Modal
  const openNewMessage = () => {
    setNewPatientName("");
    setShowNewMessage(true);
  };

  // Close New Conversation Modal
  const closeNewMessage = () => {
    setShowNewMessage(false);
    setNewPatientName("");
  };

  // Create New Conversation
  const createConversation = (e) => {
    e.preventDefault();

    const name = newPatientName.trim();

    if (!name) return;

    // Check whether patient already exists
    const existingChat = chats.find(
      (chat) =>
        chat.name.toLowerCase() === name.toLowerCase()
    );

    if (existingChat) {
      // Open existing conversation
      selectChat(existingChat.id);
    } else {
      // Create new conversation
      const newChat = {
        id: Date.now(),
        name: name,
        role: "Patient",

        avatar: name
          .split(" ")
          .map((word) => word[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),

        color: "#dbeafe",
        online: false,
        unread: 0,
        time: "Just now",
        lastMessage: "Start a conversation",
        messages: [],
      };

      setChats((prev) => [newChat, ...prev]);

      setActiveChatId(newChat.id);
    }

    setMessage("");
    setNewPatientName("");
    setShowNewMessage(false);
  };

  return (
    <div
      className="messages-page"
      style={{
        position: "relative",
      }}
    >

      {/* Page Heading */}
      <div className="messages-heading">

        <div>
          <h1>Messages</h1>

          <p>
            Communicate with your patients and healthcare team.
          </p>
        </div>

        <button className="new-message-btn">
          + New Message
        </button>

      </div>

      {/* Main Messages Container */}
      <div className="messages-container">

        {/* Left Conversation Sidebar */}
        <ConversationList
          chats={filteredChats}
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
                onChange={(e) =>
                  setNewPatientName(e.target.value)
                }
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
