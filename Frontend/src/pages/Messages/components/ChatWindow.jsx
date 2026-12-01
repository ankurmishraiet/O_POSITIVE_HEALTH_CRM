
import React, { useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  Info,
  X,
  CalendarDays,
  MessagesSquare,
  Clock,
  UserRound,
  Activity,
} from "lucide-react";

import ChatHeader from "./ChatHeader";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";

const ChatWindow = ({ chat, message, setMessage, onSend }) => {
  const messagesEndRef = useRef(null);

  const [showDetails, setShowDetails] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  // Auto scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [chat?.messages, isTyping]);

  // Reset details when switching chats
  useEffect(() => {
    setShowDetails(false);
    setIsTyping(false);
  }, [chat?.id]);

  // Date label
  const getDateLabel = (date) => {
    const today = new Date();
    const yesterday = new Date();

    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }

    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Message date
  const getMessageDate = (msg) => {
    const date = msg.createdAt ? new Date(msg.createdAt) : new Date();

    return Number.isNaN(date.getTime()) ? new Date() : date;
  };

  if (!chat) {
    return (
      <>
        <section className="chat-panel chat-empty-panel">
          <div className="chat-welcome">
            <div className="welcome-icon">
              <MessageCircle size={38} />
            </div>

            <span className="welcome-tag">MediCore AI Messaging</span>

            <h2>Your conversations, all in one place</h2>

            <p>
              Select a patient conversation from the sidebar to view messages
              and continue communication.
            </p>

            <div className="welcome-features">
              <div>
                <MessagesSquare size={17} />
                <span>Secure Messaging</span>
              </div>

              <div>
                <Activity size={17} />
                <span>Patient Communication</span>
              </div>
            </div>
          </div>
        </section>

        <style>{`
          .chat-empty-panel {
            flex: 1;
            min-width: 0;
            min-height: 500px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 30px;
            background: #f8fafc;
          }

          .chat-welcome {
            width: 100%;
            max-width: 440px;
            text-align: center;
            animation: welcomeAppear .5s ease;
          }

          .welcome-icon {
            width: 82px;
            height: 82px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 22px;
            border-radius: 25px;
            color: #087bc1;
            background: #e8f5fc;
            box-shadow: 0 12px 30px rgba(8, 123, 193, .10);
          }

          .welcome-tag {
            color: #087bc1;
            background: #e8f5fc;
            padding: 7px 13px;
            border-radius: 30px;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: .5px;
          }

          .chat-welcome h2 {
            margin: 22px 0 10px;
            color: #172b4d;
            font-size: 25px;
            font-weight: 750;
            line-height: 1.35;
          }

          .chat-welcome p {
            color: #8492a6;
            font-size: 14px;
            line-height: 1.8;
          }

          .welcome-features {
            display: flex;
            justify-content: center;
            flex-wrap: wrap;
            gap: 12px;
            margin-top: 25px;
          }

          .welcome-features div {
            display: flex;
            align-items: center;
            gap: 7px;
            padding: 10px 13px;
            border: 1px solid #e8eef5;
            border-radius: 10px;
            background: white;
            color: #64748b;
            font-size: 12px;
            font-weight: 600;
          }

          @keyframes welcomeAppear {
            from {
              opacity: 0;
              transform: translateY(15px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </>
    );
  }

  return (
    <section className="chat-panel">
      {/* Header */}
      <div className="chat-window-header">
        <ChatHeader chat={chat} />

        <button
          className={`icon-btn details-toggle ${
            showDetails ? "active-action" : ""
          }`}
          title="Chat details"
          aria-label="Toggle chat details"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((prev) => !prev)}
        >
          <Info size={19} />
        </button>
      </div>

      <div className="chat-window-body">
        {/* Conversation Area */}
        <div className="chat-conversation">
          <div className="chat-messages">
            {chat.messages.length === 0 ? (
              <div className="empty-messages">
                <div className="empty-message-icon">
                  <MessagesSquare size={32} />
                </div>

                <h3>Start a conversation</h3>

                <p>
                  Send your first message to <strong>{chat.name}</strong>.
                </p>
              </div>
            ) : (
              chat.messages.map((msg, index) => {
                const currentDate = getMessageDate(msg);

                const previousDate =
                  index > 0
                    ? getMessageDate(chat.messages[index - 1])
                    : null;

                const showDate =
                  !previousDate ||
                  currentDate.toDateString() !==
                    previousDate.toDateString();

                return (
                  <React.Fragment key={msg.id ?? index}>
                    {showDate && (
                      <div className="date-divider">
                        <span>{getDateLabel(currentDate)}</span>
                      </div>
                    )}

                    <MessageBubble message={msg} />
                  </React.Fragment>
                );
              })
            )}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="typing-indicator">
                <div className="typing-avatar">
                  {chat.avatar}
                </div>

                <div className="typing-content">
                  <div className="typing-dots">
                    <span />
                    <span />
                    <span />
                  </div>

                  <small>{chat.name} is typing...</small>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <MessageInput
            message={message}
            setMessage={setMessage}
            onSend={onSend}
          />
        </div>

        {/* Details Sidebar */}
        {showDetails && (
          <aside className="chat-details-panel">
            <div className="details-heading">
              <div>
                <h3>Chat Details</h3>
                <p>Patient information</p>
              </div>

              <button
                className="details-close"
                onClick={() => setShowDetails(false)}
                aria-label="Close chat details"
              >
                <X size={18} />
              </button>
            </div>

            {/* Patient Profile */}
            <div className="details-profile">
              <div className="details-avatar">
                {chat.avatar}
                <span
                  className={`profile-status ${
                    chat.online ? "online" : "offline"
                  }`}
                />
              </div>

              <h3 className="details-name">{chat.name}</h3>
              <p className="details-role">{chat.role || "Patient"}</p>

              <div
                className={`details-status ${
                  chat.online ? "is-online" : "is-offline"
                }`}
              >
                <span />
                {chat.online ? "Online" : "Offline"}
              </div>
            </div>

            <div className="details-divider" />

            {/* Chat Statistics */}
            <div className="details-section-title">
              Conversation Overview
            </div>

            <div className="details-stat">
              <div className="stat-icon messages-stat">
                <MessagesSquare size={18} />
              </div>

              <div>
                <strong>{chat.messages.length}</strong>
                <span>Total Messages</span>
              </div>
            </div>

            <div className="details-stat">
              <div className="stat-icon activity-stat">
                <Clock size={18} />
              </div>

              <div>
                <strong>{chat.time || "No activity"}</strong>
                <span>Last Activity</span>
              </div>
            </div>

            <div className="details-stat">
              <div className="stat-icon patient-stat">
                <UserRound size={18} />
              </div>

              <div>
                <strong>Patient</strong>
                <span>Conversation Type</span>
              </div>
            </div>

            <div className="details-stat">
              <div className="stat-icon calendar-stat">
                <CalendarDays size={18} />
              </div>

              <div>
                <strong>{chat.appointmentDate || "Not scheduled"}</strong>
                <span>Next Appointment</span>
              </div>
            </div>

            <div className="details-footer">
              <Activity size={15} />
              <span>Patient communication panel</span>
            </div>
          </aside>
        )}
      </div>

      <style>{`
        .chat-panel {
          flex: 1;
          min-width: 0;
          height: 100%;
          min-height: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #f8fafc;
          border-radius: 14px;
          position: relative;
        }

        /* Header */
        .chat-window-header {
          min-height: 76px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 20px;
          background: #fff;
          border-bottom: 1px solid #edf1f6;
          position: relative;
          z-index: 3;
        }

        .details-toggle {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: 1px solid #e8eef5;
          border-radius: 11px;
          background: #fff;
          color: #64748b;
          cursor: pointer;
          transition: .25s ease;
        }

        .details-toggle:hover,
        .details-toggle.active-action {
          color: #087bc1;
          background: #eaf6fc;
          border-color: #cceafa;
          transform: translateY(-1px);
        }

        /* Main Body */
        .chat-window-body {
          flex: 1;
          min-height: 0;
          display: flex;
          overflow: hidden;
        }

        .chat-conversation {
          flex: 1;
          min-width: 0;
          min-height: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .chat-messages {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding: 24px 28px;
          scroll-behavior: smooth;
          background:
            radial-gradient(circle at 10% 15%, rgba(8,123,193,.035), transparent 25%),
            #f8fafc;
        }

        .chat-messages::-webkit-scrollbar {
          width: 6px;
        }

        .chat-messages::-webkit-scrollbar-thumb {
          background: #d8e2ed;
          border-radius: 20px;
        }

        /* Date Divider */
        .date-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 20px 0 25px;
        }

        .date-divider::before,
        .date-divider::after {
          content: "";
          height: 1px;
          flex: 1;
          max-width: 100px;
          background: #e3eaf2;
        }

        .date-divider span {
          margin: 0 12px;
          padding: 6px 13px;
          color: #7b8ba1;
          background: #fff;
          border: 1px solid #e8eef5;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 650;
          box-shadow: 0 2px 6px rgba(15, 40, 70, .03);
        }

        /* Empty Messages */
        .empty-messages {
          min-height: 300px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          animation: chatFadeIn .4s ease;
        }

        .empty-message-icon {
          width: 68px;
          height: 68px;
          display: grid;
          place-items: center;
          margin-bottom: 15px;
          color: #087bc1;
          background: #e7f5fc;
          border-radius: 21px;
        }

        .empty-messages h3 {
          margin: 0 0 7px;
          color: #253858;
          font-size: 17px;
        }

        .empty-messages p {
          color: #8a98aa;
          font-size: 13px;
        }

        .empty-messages strong {
          color: #087bc1;
        }

        /* Typing Indicator */
        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 10px;
          width: fit-content;
          margin: 12px 0;
          animation: chatFadeIn .3s ease;
        }

        .typing-avatar {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #e4f3fb;
          color: #087bc1;
          font-size: 11px;
          font-weight: 700;
        }

        .typing-content {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 13px;
          background: #fff;
          border: 1px solid #edf1f6;
          border-radius: 12px;
        }

        .typing-dots {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .typing-dots span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #087bc1;
          animation: typingBounce 1s infinite ease-in-out;
        }

        .typing-dots span:nth-child(2) {
          animation-delay: .15s;
        }

        .typing-dots span:nth-child(3) {
          animation-delay: .3s;
        }

        .typing-content small {
          color: #8290a3;
          font-size: 11px;
        }

        /* Details Sidebar */
        .chat-details-panel {
          width: 275px;
          min-width: 275px;
          height: 100%;
          overflow-y: auto;
          padding: 20px 17px;
          background: #fff;
          border-left: 1px solid #e9eef4;
          box-shadow: -8px 0 25px rgba(20, 50, 80, .035);
          animation: detailsSlideIn .25s ease;
        }

        .chat-details-panel::-webkit-scrollbar {
          width: 4px;
        }

        .chat-details-panel::-webkit-scrollbar-thumb {
          background: #dce5ee;
          border-radius: 10px;
        }

        .details-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 25px;
        }

        .details-heading h3 {
          margin: 0;
          color: #253858;
          font-size: 15px;
          font-weight: 750;
        }

        .details-heading p {
          margin: 4px 0 0;
          color: #9aa7b7;
          font-size: 11px;
        }

        .details-close {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border: 0;
          border-radius: 9px;
          background: #f3f6fa;
          color: #64748b;
          cursor: pointer;
          transition: .2s;
        }

        .details-close:hover {
          color: #ef4653;
          background: #fff0f1;
          transform: rotate(90deg);
        }

        /* Profile */
        .details-profile {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 5px 0 18px;
        }

        .details-avatar {
          width: 76px;
          height: 76px;
          display: grid;
          place-items: center;
          position: relative;
          border-radius: 23px;
          background: #eaf5fc;
          color: #087bc1;
          font-size: 24px;
          font-weight: 750;
          box-shadow: 0 7px 18px rgba(8, 123, 193, .12);
        }

        .profile-status {
          position: absolute;
          width: 13px;
          height: 13px;
          right: -3px;
          bottom: 2px;
          border: 3px solid white;
          border-radius: 50%;
        }

        .profile-status.online {
          background: #22c55e;
        }

        .profile-status.offline {
          background: #94a3b8;
        }

        .details-name {
          margin: 13px 0 4px;
          color: #253858;
          font-size: 16px;
          font-weight: 750;
        }

        .details-role {
          margin: 0;
          color: #94a3b8;
          font-size: 12px;
        }

        .details-status {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 12px;
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 650;
        }

        .details-status span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
        }

        .is-online {
          color: #16834a;
          background: #eaf8f0;
        }

        .is-online span {
          background: #22c55e;
        }

        .is-offline {
          color: #78869a;
          background: #f1f4f7;
        }

        .is-offline span {
          background: #94a3b8;
        }

        .details-divider {
          height: 1px;
          margin: 5px 0 20px;
          background: #edf1f6;
        }

        .details-section-title {
          margin-bottom: 15px;
          color: #9aa7b7;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: .8px;
          text-transform: uppercase;
        }

        /* Statistics */
        .details-stat {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 9px;
          margin-bottom: 9px;
          border: 1px solid #edf1f6;
          border-radius: 12px;
          background: #fff;
          transition: .2s ease;
        }

        .details-stat:hover {
          border-color: #cceafa;
          background: #f7fcff;
          transform: translateX(3px);
        }

        .stat-icon {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 10px;
        }

        .messages-stat {
          color: #087bc1;
          background: #e8f5fc;
        }

        .activity-stat {
          color: #7c3aed;
          background: #f2edff;
        }

        .patient-stat {
          color: #16834a;
          background: #eaf8f0;
        }

        .calendar-stat {
          color: #d97706;
          background: #fff6e8;
        }

        .details-stat div:last-child {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .details-stat strong {
          color: #344563;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .details-stat span {
          color: #9aa7b7;
          font-size: 10px;
        }

        .details-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 20px;
          padding: 11px 7px;
          border-radius: 10px;
          color: #087bc1;
          background: #f0f9fe;
          font-size: 10px;
          font-weight: 600;
        }

        @keyframes typingBounce {
          0%, 60%, 100% {
            transform: translateY(0);
            opacity: .5;
          }
          30% {
            transform: translateY(-5px);
            opacity: 1;
          }
        }

        @keyframes detailsSlideIn {
          from {
            opacity: 0;
            transform: translateX(15px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes chatFadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Responsive */
        @media (max-width: 900px) {
          .chat-details-panel {
            width: 245px;
            min-width: 245px;
          }

          .chat-messages {
            padding: 20px 17px;
          }
        }

        @media (max-width: 650px) {
          .chat-window-header {
            min-height: 65px;
            padding: 8px 12px;
          }

          .chat-window-body {
            position: relative;
          }

          .chat-details-panel {
            position: absolute;
            z-index: 5;
            top: 0;
            right: 0;
            width: min(290px, 90%);
            min-width: 0;
            height: 100%;
            box-shadow: -10px 0 30px rgba(20, 50, 80, .12);
          }

          .chat-messages {
            padding: 17px 12px;
          }
        }
      `}</style>
    </section>
  );
};

export default ChatWindow;
