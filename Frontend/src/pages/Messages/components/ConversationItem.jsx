
import React from "react";
import { CheckCheck, Pin } from "lucide-react";

const ConversationItem = ({ chat, active, onClick }) => {
  const hasUnread = (chat.unread || 0) > 0;
  const isMe = chat.lastMessage?.startsWith("You:");

  return (
    <>
      <style>{`
        .conversation-item {
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          padding: 13px 12px;
          margin: 3px 7px;
          cursor: pointer;
          border: 1px solid transparent;
          border-radius: 12px;
          outline: none;
          transition: all .25s ease;
        }

        .conversation-item:hover {
          background: #f5f9fc;
          transform: translateX(2px);
        }

        .conversation-item:focus-visible {
          outline: 2px solid #087bc1;
          outline-offset: 2px;
        }

        .conversation-item.selected {
          background: #edf7fd;
          border-color: #d7edf9;
          box-shadow: 0 3px 10px rgba(8, 123, 193, .05);
        }

        .conversation-item.selected::before {
          content: "";
          position: absolute;
          left: -1px;
          top: 20%;
          height: 60%;
          width: 3px;
          border-radius: 0 5px 5px 0;
          background: #087bc1;
        }

        /* Avatar */
        .chat-avatar {
          position: relative;
          width: 46px;
          height: 46px;
          min-width: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #fff;
          border-radius: 15px;
          color: white;
          font-weight: 700;
          font-size: 14px;
          box-shadow: 0 3px 8px rgba(15, 40, 70, .09);
          transition: transform .25s ease;
        }

        .conversation-item:hover .chat-avatar {
          transform: scale(1.05);
        }

        .online-indicator {
          position: absolute;
          right: -3px;
          bottom: -2px;
          width: 12px;
          height: 12px;
          border: 2px solid white;
          border-radius: 50%;
        }

        .online-indicator.online {
          background: #22c55e;
          box-shadow: 0 0 0 2px rgba(34, 197, 94, .10);
        }

        .online-indicator.offline {
          background: #cbd5e1;
        }

        /* Conversation Content */
        .conversation-info {
          flex: 1;
          min-width: 0;
        }

        .conversation-top,
        .conversation-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          min-width: 0;
        }

        .conversation-top h3 {
          margin: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 13px;
          font-weight: 650;
          color: #334155;
          transition: color .2s ease;
        }

        .conversation-item.selected .conversation-top h3 {
          color: #123d83;
        }

        .unread-name {
          font-weight: 750 !important;
          color: #172b4d !important;
        }

        .conversation-time {
          flex-shrink: 0;
          color: #a0adbd;
          font-size: 10px;
          font-weight: 500;
        }

        .conversation-item.selected .conversation-time {
          color: #087bc1;
        }

        /* Last Message */
        .conversation-bottom {
          margin-top: 6px;
        }

        .message-preview {
          display: flex;
          align-items: center;
          gap: 5px;
          min-width: 0;
          flex: 1;
        }

        .message-preview p {
          margin: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: #94a3b8;
          font-size: 11.5px;
          font-weight: 450;
        }

        .unread-message {
          color: #475569 !important;
          font-weight: 650 !important;
        }

        .preview-check {
          flex-shrink: 0;
          color: #087bc1;
        }

        /* Unread Badge */
        .unread-count {
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 19px;
          height: 19px;
          padding: 0 5px;
          border-radius: 20px;
          background: #087bc1;
          color: white;
          font-size: 10px;
          font-weight: 700;
          box-shadow: 0 2px 5px rgba(8, 123, 193, .15);
          animation: unreadPop .3s ease;
        }

        .conversation-item.selected .unread-count {
          background: #123d83;
        }

        @keyframes unreadPop {
          from {
            opacity: 0;
            transform: scale(.7);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @media (max-width: 480px) {
          .conversation-item {
            gap: 9px;
            padding: 11px 9px;
          }

          .chat-avatar {
            width: 41px;
            height: 41px;
            min-width: 41px;
            border-radius: 13px;
          }

          .conversation-top h3 {
            font-size: 12px;
          }

          .message-preview p {
            font-size: 10.5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .conversation-item,
          .chat-avatar {
            transition: none;
          }

          .unread-count {
            animation: none;
          }
        }
      `}</style>

      <div
        className={`conversation-item ${active ? "selected" : ""}`}
        onClick={onClick}
        role="button"
        tabIndex={0}
        aria-current={active ? "true" : undefined}
        aria-label={`${chat.name}, ${hasUnread ? `${chat.unread} unread messages` : "no unread messages"}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.();
          }
        }}
      >
        {/* Patient Avatar */}
        <div
          className="chat-avatar"
          style={{ background: chat.color || "#087bc1" }}
          title={chat.online ? "Online" : "Offline"}
        >
          {chat.avatar}

          <span
            className={`online-indicator ${
              chat.online ? "online" : "offline"
            }`}
          />
        </div>

        {/* Conversation Details */}
        <div className="conversation-info">
          <div className="conversation-top">
            <h3 className={hasUnread ? "unread-name" : ""}>
              {chat.name}
            </h3>

            <span className="conversation-time">
              {chat.time}
            </span>
          </div>

          <div className="conversation-bottom">
            <div className="message-preview">
              {isMe && (
                <CheckCheck
                  size={14}
                  className="preview-check"
                  aria-label="Message sent"
                />
              )}

              <p className={hasUnread ? "unread-message" : ""}>
                {chat.lastMessage || "No messages yet"}
              </p>
            </div>

            {hasUnread && (
              <span className="unread-count">
                {chat.unread > 99 ? "99+" : chat.unread}
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ConversationItem;
