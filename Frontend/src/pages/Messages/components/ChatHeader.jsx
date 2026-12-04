import React, { useEffect, useState } from "react";
import {
  Phone,
  Video,
  MessageCircle,
  MoreVertical,
  UserRound,
  ChevronDown,
  User,
  FileText,
  BellOff,
  Bell,
  X,
  Mail,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

// WhatsApp needs digits only, with the country code.
// A plain 10 digit number is treated as an Indian number (+91).
const whatsappNumber = (phone = "") => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? "91" + digits : digits;
};

// A new random room for every call, so nobody can guess the link
const makeRoomLink = () => {
  const random = crypto.randomUUID().slice(0, 12);
  return "https://meet.jit.si/medicore-" + random;
};

const ChatHeader = ({ chat }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [notice, setNotice] = useState("");
  const [videoLink, setVideoLink] = useState("");

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const closeOnEscape = (e) => {
      if (e.key === "Escape") {
        setShowMenu(false);
        setShowProfile(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  // A new patient means a new video room
  useEffect(() => {
    setVideoLink("");
  }, [chat?.id]);

  if (!chat) return null;

  const handleAction = (action) => {
    setNotice(action);
    setShowMenu(false);
  };

  // Opens the phone dialer with the patient's number
  const handleVoiceCall = () => {
    if (!chat.phone) {
      handleAction("No phone number saved for this patient.");
      return;
    }
    window.location.href = "tel:" + chat.phone;
  };

  // Opens a video room in a new tab and copies the link
  const handleVideoCall = () => {
    const link = videoLink || makeRoomLink();
    setVideoLink(link);

    window.open(link, "_blank", "noopener,noreferrer");
    navigator.clipboard?.writeText(link);
    handleAction("Video room opened. Link copied.");
  };

  // Sends the same room link to the patient on WhatsApp
  const shareVideoOnWhatsApp = () => {
    if (!chat.phone) {
      handleAction("No phone number saved for this patient.");
      return;
    }

    const link = videoLink || makeRoomLink();
    setVideoLink(link);

    const text = "Hello " + chat.name + ", please join your video consultation: " + link;

    window.open(
      "https://wa.me/" + whatsappNumber(chat.phone) + "?text=" + encodeURIComponent(text),
      "_blank",
      "noopener,noreferrer"
    );
    setShowMenu(false);
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    handleAction(
      nextMuted
        ? "Notifications muted successfully."
        : "Notifications enabled successfully."
    );
  };

  return (
    <>
      <style>{`
        .chat-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 15px 22px;
          background: #ffffff;
          border-bottom: 1px solid #e8edf3;
          min-height: 76px;
          position: relative;
          z-index: 5;
        }

        .chat-user {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .clickable-user {
          cursor: pointer;
          padding: 6px 9px;
          margin-left: -9px;
          border-radius: 10px;
          transition: background 0.2s ease;
        }

        .clickable-user:hover {
          background: #f1f7fc;
        }

        .chat-user .chat-avatar {
          position: relative;
          width: 44px;
          height: 44px;
          min-width: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          color: white;
          font-size: 14px;
          font-weight: 700;
        }

        .chat-user h3 {
          margin: 0 0 5px;
          color: #172b4d;
          font-size: 15px;
          font-weight: 700;
        }

        .chat-user > div:nth-child(2) > span {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #8290a5;
          font-size: 11px;
        }

        .online-text {
          color: #16a36a !important;
          font-weight: 600;
          margin-left: 5px;
        }

        .offline-text {
          color: #94a3b8 !important;
          font-weight: 600;
          margin-left: 5px;
        }

        .profile-chevron {
          color: #94a3b8;
          transition: transform 0.2s ease;
        }

        .clickable-user:hover .profile-chevron {
          transform: translateY(2px);
        }

        .chat-actions {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .chat-actions .icon-btn {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e8edf3;
          border-radius: 10px;
          background: #ffffff;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .chat-actions .icon-btn:hover,
        .chat-actions .active-action {
          color: #087bc1;
          background: #eaf5fc;
          border-color: #b8ddf3;
        }

        .chat-menu-wrapper {
          position: relative;
        }

        .chat-dropdown {
          position: absolute;
          top: 47px;
          right: 0;
          width: 235px;
          padding: 7px;
          background: #ffffff;
          border: 1px solid #e8edf3;
          border-radius: 12px;
          box-shadow: 0 12px 35px rgba(15, 23, 42, 0.13);
          animation: chatMenuIn 0.18s ease;
          z-index: 20;
        }

        .chat-dropdown button {
          display: flex;
          align-items: center;
          gap: 11px;
          width: 100%;
          padding: 11px 10px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #475569;
          font-size: 12px;
          text-align: left;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .chat-dropdown button:hover {
          background: #f1f7fc;
          color: #087bc1;
        }

        .chat-dropdown button.danger-option:hover {
          background: #fff1f2;
          color: #e11d48;
        }

        .chat-notice {
          position: absolute;
          top: 85px;
          right: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 16px;
          background: #172b4d;
          color: white;
          border-radius: 9px;
          font-size: 12px;
          box-shadow: 0 6px 20px rgba(15, 23, 42, 0.15);
          animation: chatMenuIn 0.2s ease;
          z-index: 30;
        }

        .profile-overlay {
          position: fixed;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(15, 23, 42, 0.42);
          backdrop-filter: blur(3px);
          z-index: 1000;
          animation: profileFade 0.2s ease;
        }

        .profile-modal {
          position: relative;
          width: 100%;
          max-width: 370px;
          padding: 30px;
          border-radius: 18px;
          background: #ffffff;
          text-align: center;
          box-shadow: 0 20px 60px rgba(0,0,0,0.18);
          animation: profileSlide 0.25s ease;
        }

        .profile-close {
          position: absolute;
          top: 14px;
          right: 14px;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 8px;
          background: #f1f5f9;
          color: #64748b;
          cursor: pointer;
        }

        .profile-avatar {
          width: 76px;
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 5px auto 15px;
          border-radius: 50%;
          color: white;
          font-size: 23px;
          font-weight: 700;
        }

        .profile-modal h3 {
          margin: 0;
          color: #172b4d;
          font-size: 20px;
        }

        .profile-modal > p {
          margin: 6px 0 12px;
          color: #94a3b8;
          font-size: 13px;
        }

        .profile-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 12px;
          margin-bottom: 20px;
          border-radius: 20px;
          background: #f0fdf4;
          color: #16a36a;
          font-size: 11px;
          font-weight: 600;
        }

        .profile-status.offline-status {
          background: #f1f5f9;
          color: #64748b;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #22c55e;
        }

        .offline-dot {
          background: #94a3b8;
        }

        .profile-detail {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 13px 0;
          border-top: 1px solid #edf1f5;
          text-align: left;
        }

        .profile-detail span {
          color: #94a3b8;
          font-size: 12px;
        }

        .profile-detail strong {
          color: #334155;
          font-size: 12px;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .profile-done {
          width: 100%;
          padding: 12px;
          margin-top: 17px;
          border: none;
          border-radius: 9px;
          background: #087bc1;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .profile-done:hover {
          background: #05649f;
        }

        @keyframes chatMenuIn {
          from { opacity: 0; transform: translateY(-7px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes profileFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes profileSlide {
          from { opacity: 0; transform: translateY(12px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (max-width: 600px) {
          .chat-header {
            padding: 12px;
            gap: 6px;
          }

          .chat-user {
            gap: 8px;
          }

          .chat-user h3 {
            font-size: 13px;
          }

          .chat-user .chat-avatar {
            width: 38px;
            height: 38px;
            min-width: 38px;
          }

          .chat-actions {
            gap: 5px;
          }

          .chat-actions .icon-btn {
            width: 33px;
            height: 33px;
          }

          .profile-chevron {
            display: none;
          }
        }

        @media (max-width: 380px) {
          .chat-actions button[title="Video call"] {
            display: none;
          }
        }
      `}</style>

      <div className="chat-header">
        {/* Patient Information */}
        <div
          className="chat-user clickable-user"
          onClick={() => setShowProfile(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setShowProfile(true);
            }
          }}
        >
          <div className="chat-avatar" style={{ background: chat.color }}>
            {chat.avatar}
            {chat.online && <span className="online-indicator online" />}
          </div>

          <div>
            <h3>{chat.name}</h3>
            <span>
              <UserRound size={13} />
              {chat.role}
              <span className={chat.online ? "online-text" : "offline-text"}>
                • {chat.online ? "Online" : "Offline"}
              </span>
            </span>
          </div>

          <ChevronDown size={16} className="profile-chevron" />
        </div>

        {/* Header Actions */}
        <div className="chat-actions">
          <button
            className="icon-btn"
            title="Voice call"
            aria-label="Voice call"
            onClick={handleVoiceCall}
          >
            <Phone size={18} />
          </button>

          <button
            className="icon-btn"
            title="Video call"
            aria-label="Video call"
            onClick={handleVideoCall}
          >
            <Video size={18} />
          </button>

          <div className="chat-menu-wrapper">
            <button
              className={`icon-btn ${showMenu ? "active-action" : ""}`}
              title="More options"
              aria-label="More options"
              aria-expanded={showMenu}
              onClick={() => setShowMenu((prev) => !prev)}
            >
              <MoreVertical size={19} />
            </button>

            {showMenu && (
              <div className="chat-dropdown">
                <button
                  onClick={() => {
                    setShowProfile(true);
                    setShowMenu(false);
                  }}
                >
                  <User size={16} />
                  View Profile
                </button>

                <button onClick={() => handleAction("Medical records section selected.")}>
                  <FileText size={16} />
                  Medical Records
                </button>

                <button onClick={shareVideoOnWhatsApp}>
                  <MessageCircle size={16} />
                  Send Video Link on WhatsApp
                </button>

                <button className="danger-option" onClick={toggleMute}>
                  {isMuted ? <Bell size={16} /> : <BellOff size={16} />}
                  {isMuted ? "Unmute Notifications" : "Mute Notifications"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Feedback */}
      {notice && (
        <div className="chat-notice">
          <ShieldCheck size={15} />
          {notice}
        </div>
      )}

      {/* Patient Profile */}
      {showProfile && (
        <div className="profile-overlay" onClick={() => setShowProfile(false)}>
          <div
            className="profile-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Patient profile"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="profile-close"
              onClick={() => setShowProfile(false)}
              aria-label="Close profile"
            >
              <X size={18} />
            </button>

            <div className="profile-avatar" style={{ background: chat.color }}>
              {chat.avatar}
            </div>

            <h3>{chat.name}</h3>
            <p>{chat.role}</p>

            <div className={`profile-status ${chat.online ? "" : "offline-status"}`}>
              <span className={`status-dot ${chat.online ? "" : "offline-dot"}`} />
              {chat.online ? "Currently Online" : "Currently Offline"}
            </div>

            <div className="profile-detail">
              <span>Patient Name</span>
              <strong>{chat.name}</strong>
            </div>

            <div className="profile-detail">
              <span>Account Type</span>
              <strong>{chat.role}</strong>
            </div>

            {chat.phone && (
              <div className="profile-detail">
                <span>
                  <Phone size={13} /> Phone
                </span>
                <strong>{chat.phone}</strong>
              </div>
            )}

            {chat.email && (
              <div className="profile-detail">
                <span>
                  <Mail size={13} /> Email
                </span>
                <strong>{chat.email}</strong>
              </div>
            )}

            {chat.appointmentDate && (
              <div className="profile-detail">
                <span>
                  <CalendarDays size={13} /> Appointment
                </span>
                <strong>{chat.appointmentDate}</strong>
              </div>
            )}

            <button className="profile-done" onClick={() => setShowProfile(false)}>
              Close Profile
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatHeader;