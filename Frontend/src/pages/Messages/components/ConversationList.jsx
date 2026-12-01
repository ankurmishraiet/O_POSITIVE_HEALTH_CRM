
import React, { useMemo, useState } from "react";
import {
  Search,
  Plus,
  MessageSquarePlus,
  MessagesSquare,
  Users,
  X,
} from "lucide-react";

import ConversationItem from "./ConversationItem";

const ConversationList = ({
  chats = [],
  activeChatId,
  search = "",
  setSearch,
  onSelectChat,
  onNewMessage,
}) => {
  const [activeTab, setActiveTab] = useState("all");

  const unreadCount = chats.filter(
    (chat) => (chat.unread || 0) > 0
  ).length;

  const filteredChats = useMemo(() => {
    return chats.filter((chat) => {
      const matchesSearch = (chat.name || "")
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesTab =
        activeTab === "all" || (chat.unread || 0) > 0;

      return matchesSearch && matchesTab;
    });
  }, [chats, search, activeTab]);

  return (
    <>
      <style>{`
        /* Main Panel */
        .conversation-panel {
          display: flex;
          flex-direction: column;
          width: 340px;
          min-width: 300px;
          height: 100%;
          min-height: 0;
          background: #ffffff;
          border-right: 1px solid #e8eef5;
          overflow: hidden;
          position: relative;
        }

        /* Header */
        .conversation-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 23px 19px 18px;
        }

        .conversation-heading {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .conversation-heading-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #eaf5fc;
          color: #087bc1;
        }

        .conversation-header h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 750;
          color: #172b4d;
          letter-spacing: -.3px;
        }

        .conversation-total {
          display: block;
          margin-top: 4px;
          color: #9aa7b7;
          font-size: 11px;
        }

        .conversation-total strong {
          color: #64748b;
          font-weight: 650;
        }

        /* New Message Button */
        .conversation-header .icon-btn {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border: none;
          border-radius: 11px;
          background: #087bc1;
          color: white;
          cursor: pointer;
          box-shadow: 0 4px 10px rgba(8, 123, 193, .17);
          transition: all .25s ease;
        }

        .conversation-header .icon-btn:hover {
          background: #05649f;
          transform: translateY(-2px);
          box-shadow: 0 6px 14px rgba(8, 123, 193, .24);
        }

        .conversation-header .icon-btn:active {
          transform: scale(.95);
        }

        /* Search */
        .conversation-search {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 0 17px 17px;
          padding: 11px 12px;
          background: #f8fafc;
          border: 1px solid #e9eef4;
          border-radius: 11px;
          color: #94a3b8;
          transition: all .2s ease;
        }

        .conversation-search:focus-within {
          background: #fff;
          border-color: #87c9eb;
          box-shadow: 0 0 0 3px rgba(8, 123, 193, .07);
        }

        .conversation-search input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          font-size: 12px;
          color: #334155;
        }

        .conversation-search input::placeholder {
          color: #a3afbd;
        }

        .clear-search {
          width: 23px;
          height: 23px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: none;
          border-radius: 6px;
          background: #e9eef4;
          color: #64748b;
          cursor: pointer;
          transition: .2s;
        }

        .clear-search:hover {
          color: #ef4653;
          background: #fff0f1;
        }

        /* Tabs */
        .conversation-tabs {
          display: flex;
          gap: 23px;
          padding: 0 19px;
          border-bottom: 1px solid #edf1f6;
        }

        .conversation-tabs button {
          position: relative;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 11px 1px 13px;
          border: none;
          background: transparent;
          color: #94a3b8;
          font-size: 12px;
          font-weight: 550;
          cursor: pointer;
          transition: color .2s ease;
        }

        .conversation-tabs button:hover {
          color: #087bc1;
        }

        .conversation-tabs button.active {
          color: #087bc1;
          font-weight: 750;
        }

        .conversation-tabs button.active::after {
          content: "";
          position: absolute;
          bottom: -1px;
          left: 0;
          width: 100%;
          height: 2px;
          border-radius: 5px 5px 0 0;
          background: #087bc1;
          animation: tabSlide .25s ease;
        }

        .conversation-tabs button span {
          min-width: 19px;
          height: 19px;
          display: grid;
          place-items: center;
          padding: 0 5px;
          border-radius: 20px;
          background: #f1f5f9;
          color: #64748b;
          font-size: 10px;
          font-weight: 650;
        }

        .conversation-tabs button.active span {
          background: #e3f3fc;
          color: #087bc1;
        }

        /* List */
        .conversation-list {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding: 9px 5px;
          scroll-behavior: smooth;
        }

        .conversation-list::-webkit-scrollbar {
          width: 5px;
        }

        .conversation-list::-webkit-scrollbar-track {
          background: transparent;
        }

        .conversation-list::-webkit-scrollbar-thumb {
          background: #dce5ee;
          border-radius: 10px;
        }

        .conversation-list::-webkit-scrollbar-thumb:hover {
          background: #b8c8d8;
        }

        /* List Label */
        .conversation-list-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 13px 7px;
          color: #a0adbd;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: .7px;
          text-transform: uppercase;
        }

        .conversation-list-label span:last-child {
          color: #087bc1;
        }

        /* Empty State */
        .empty-search {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 11px;
          min-height: 250px;
          padding: 30px 18px;
          color: #94a3b8;
          text-align: center;
          animation: emptyAppear .3s ease;
        }

        .empty-search-icon {
          width: 60px;
          height: 60px;
          display: grid;
          place-items: center;
          border-radius: 19px;
          background: #eff7fc;
          color: #087bc1;
        }

        .empty-search h3 {
          margin: 2px 0 0;
          color: #475569;
          font-size: 13px;
          font-weight: 700;
        }

        .empty-search p {
          max-width: 210px;
          margin: 0;
          color: #9aa7b7;
          font-size: 11px;
          line-height: 1.6;
        }

        .empty-reset {
          margin-top: 5px;
          padding: 8px 13px;
          border: 1px solid #cceafa;
          border-radius: 8px;
          background: #f0f9fe;
          color: #087bc1;
          font-size: 11px;
          font-weight: 650;
          cursor: pointer;
          transition: .2s;
        }

        .empty-reset:hover {
          background: #087bc1;
          color: white;
        }

        /* Footer */
        .conversation-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 17px;
          border-top: 1px solid #edf1f6;
          background: #fff;
          color: #9aa7b7;
          font-size: 10px;
        }

        .conversation-footer span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 0 3px #eaf8f0;
        }

        /* Animations */
        @keyframes tabSlide {
          from {
            width: 0;
          }
          to {
            width: 100%;
          }
        }

        @keyframes emptyAppear {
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
        @media (max-width: 768px) {
          .conversation-panel {
            width: 100%;
            min-width: 0;
            border-right: none;
          }
        }

        @media (max-width: 480px) {
          .conversation-header {
            padding: 17px 14px;
          }

          .conversation-search {
            margin: 0 13px 14px;
          }

          .conversation-tabs {
            padding: 0 15px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .conversation-panel *,
          .conversation-panel *::before,
          .conversation-panel *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <aside className="conversation-panel">

        {/* Header */}
        <div className="conversation-header">
          <div className="conversation-heading">
            <div className="conversation-heading-icon">
              <MessagesSquare size={19} />
            </div>

            <div>
              <h2>Conversations</h2>
              <span className="conversation-total">
                <strong>{chats.length}</strong> patient contacts
              </span>
            </div>
          </div>

          <button
            className="icon-btn"
            onClick={onNewMessage}
            title="Start new conversation"
            aria-label="Start new conversation"
          >
            <Plus size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="conversation-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch?.(e.target.value)}
            aria-label="Search conversations"
          />

          {search && (
            <button
              className="clear-search"
              onClick={() => setSearch?.("")}
              title="Clear search"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="conversation-tabs">
          <button
            className={activeTab === "all" ? "active" : ""}
            onClick={() => setActiveTab("all")}
            aria-pressed={activeTab === "all"}
          >
            All
            <span>{chats.length}</span>
          </button>

          <button
            className={activeTab === "unread" ? "active" : ""}
            onClick={() => setActiveTab("unread")}
            aria-pressed={activeTab === "unread"}
          >
            Unread
            <span>{unreadCount}</span>
          </button>
        </div>

        {/* Conversation List */}
        <div className="conversation-list">
          {filteredChats.length > 0 ? (
            <>
              <div className="conversation-list-label">
                <span>
                  {activeTab === "unread"
                    ? "Unread Messages"
                    : "Recent Conversations"}
                </span>

                <span>{filteredChats.length} results</span>
              </div>

              {filteredChats.map((chat) => (
                <ConversationItem
                  key={chat.id}
                  chat={chat}
                  active={activeChatId === chat.id}
                  onClick={() => onSelectChat?.(chat.id)}
                />
              ))}
            </>
          ) : (
            <div className="empty-search">
              <div className="empty-search-icon">
                {activeTab === "unread" ? (
                  <MessagesSquare size={27} />
                ) : (
                  <MessageSquarePlus size={27} />
                )}
              </div>

              <h3>
                {activeTab === "unread"
                  ? "All caught up!"
                  : "No conversations found"}
              </h3>

              <p>
                {activeTab === "unread"
                  ? "You don't have any unread patient messages right now."
                  : search
                  ? `We couldn't find any patient matching "${search}".`
                  : "Start a new conversation to connect with a patient."}
              </p>

              {search && (
                <button
                  className="empty-reset"
                  onClick={() => setSearch?.("")}
                >
                  Clear Search
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="conversation-footer">
          <span />
          <Users size={13} />
          <p>Patient communication workspace</p>
        </div>
      </aside>
    </>
  );
};

export default ConversationList;
