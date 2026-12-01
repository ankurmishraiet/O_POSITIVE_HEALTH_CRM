
import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCheck,
  Copy,
  FileText,
  Download,
  ExternalLink,
} from "lucide-react";

const MessageBubble = ({ message }) => {
  const isMe = message.sender === "me";

  const [showActions, setShowActions] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;

    const timer = setTimeout(() => setCopied(false), 1500);

    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    if (!message.text) return;

    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setShowActions(false);
    } catch (error) {
      console.error("Unable to copy message:", error);
    }
  };

  const renderStatus = () => {
    if (!isMe) return null;

    switch (message.status) {
      case "read":
        return (
          <CheckCheck
            size={15}
            className="message-read"
            aria-label="Read"
          />
        );

      case "delivered":
        return (
          <CheckCheck
            size={15}
            className="message-delivered"
            aria-label="Delivered"
          />
        );

      default:
        return (
          <Check
            size={15}
            className="message-sent"
            aria-label="Sent"
          />
        );
    }
  };

  return (
    <>
      <style>{`
        /* Message Row */
        .message-row {
          display: flex;
          align-items: flex-end;
          width: 100%;
          margin: 13px 0;
          animation: messageAppear .3s ease both;
        }

        .message-row.me {
          justify-content: flex-end;
        }

        .message-row.them {
          justify-content: flex-start;
        }

        .message-content {
          position: relative;
          max-width: 70%;
          min-width: 100px;
        }

        /* Message Bubble */
        .message-bubble {
          position: relative;
          padding: 11px 15px;
          border-radius: 15px;
          font-size: 13px;
          line-height: 1.65;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
          box-shadow: 0 2px 5px rgba(15, 40, 70, .035);
          transition: box-shadow .2s ease;
        }

        .message-bubble:hover {
          box-shadow: 0 4px 12px rgba(15, 40, 70, .07);
        }

        .message-row.me .message-bubble {
          background: linear-gradient(135deg, #087bc1, #086eae);
          color: #fff;
          border-bottom-right-radius: 4px;
        }

        .message-row.them .message-bubble {
          background: #fff;
          color: #334155;
          border: 1px solid #edf1f6;
          border-bottom-left-radius: 4px;
        }

        /* Message Actions */
        .message-actions {
          position: absolute;
          top: -17px;
          right: 5px;
          display: flex;
          align-items: center;
          gap: 3px;
          padding: 4px;
          background: #fff;
          border: 1px solid #e8eef5;
          border-radius: 9px;
          box-shadow: 0 4px 12px rgba(15, 40, 70, .10);
          z-index: 2;
          opacity: 0;
          visibility: hidden;
          transform: translateY(4px);
          transition: all .2s ease;
        }

        .message-content:hover .message-actions,
        .message-content:focus-within .message-actions,
        .message-actions.visible {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        .message-actions button {
          width: 27px;
          height: 27px;
          display: grid;
          place-items: center;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: #64748b;
          cursor: pointer;
          transition: .2s ease;
        }

        .message-actions button:hover {
          background: #eaf5fc;
          color: #087bc1;
        }

        /* Copy Feedback */
        .copy-feedback {
          position: absolute;
          top: -43px;
          right: 0;
          z-index: 3;
          padding: 6px 10px;
          border-radius: 7px;
          background: #172b4d;
          color: #fff;
          font-size: 10px;
          font-weight: 600;
          white-space: nowrap;
          animation: feedbackAppear .2s ease;
        }

        /* Message Time */
        .message-meta {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 5px;
          margin-top: 6px;
          padding: 0 3px;
          color: #a0adbd;
          font-size: 10px;
          font-weight: 500;
        }

        .message-row.them .message-meta {
          justify-content: flex-start;
        }

        .message-sent {
          color: #94a3b8;
        }

        .message-delivered {
          color: #94a3b8;
        }

        .message-read {
          color: #22c55e;
        }

        /* Image Attachment */
        .message-image-wrapper {
          display: block;
          width: fit-content;
          max-width: 250px;
          margin-top: 7px;
          overflow: hidden;
          border-radius: 12px;
          background: #eaf0f5;
        }

        .message-image {
          display: block;
          width: 100%;
          max-width: 250px;
          max-height: 210px;
          object-fit: cover;
          transition: transform .3s ease;
        }

        .message-image-wrapper:hover .message-image {
          transform: scale(1.035);
        }

        /* Document Attachment */
        .message-attachment {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 180px;
          max-width: 270px;
          margin-top: 8px;
          padding: 10px;
          border-radius: 11px;
          background: rgba(255, 255, 255, .16);
          border: 1px solid rgba(255, 255, 255, .16);
        }

        .message-row.them .message-attachment {
          background: #f8fafc;
          border-color: #e8eef5;
        }

        .attachment-icon {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 9px;
          background: rgba(255, 255, 255, .2);
          color: inherit;
        }

        .message-row.them .attachment-icon {
          background: #e8f5fc;
          color: #087bc1;
        }

        .attachment-info {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
          gap: 3px;
        }

        .attachment-info strong {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 11px;
          font-weight: 650;
        }

        .attachment-info span {
          opacity: .75;
          font-size: 9px;
        }

        .attachment-download {
          width: 29px;
          height: 29px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 7px;
          color: inherit;
          transition: .2s;
        }

        .attachment-download:hover {
          background: rgba(255, 255, 255, .2);
          transform: translateY(-2px);
        }

        .message-row.them .attachment-download:hover {
          background: #e8f5fc;
          color: #087bc1;
        }

        /* Animations */
        @keyframes messageAppear {
          from {
            opacity: 0;
            transform: translateY(9px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes feedbackAppear {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Responsive */
        @media (max-width: 600px) {
          .message-content {
            max-width: 85%;
            min-width: 80px;
          }

          .message-bubble {
            padding: 10px 12px;
            font-size: 12px;
          }

          .message-image-wrapper,
          .message-image {
            max-width: 210px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .message-row,
          .message-actions,
          .message-image,
          .message-bubble {
            animation: none;
            transition: none;
          }
        }
      `}</style>

      <div className={`message-row ${isMe ? "me" : "them"}`}>
        <div
          className="message-content"
          onMouseEnter={() => setShowActions(true)}
          onMouseLeave={() => setShowActions(false)}
        >
          {/* Copy Action */}
          {message.text && (
            <div
              className={`message-actions ${showActions ? "visible" : ""}`}
            >
              <button
                onClick={handleCopy}
                title="Copy message"
                aria-label="Copy message"
              >
                <Copy size={14} />
              </button>
            </div>
          )}

          {copied && (
            <span className="copy-feedback">
              Message copied!
            </span>
          )}

          {/* Text */}
          {message.text && (
            <div className="message-bubble">
              {message.text}
            </div>
          )}

          {/* Image */}
          {message.image && (
            <a
              href={message.image}
              target="_blank"
              rel="noopener noreferrer"
              className="message-image-wrapper"
              aria-label="Open image attachment"
            >
              <img
                src={message.image}
                alt="Message attachment"
                className="message-image"
                loading="lazy"
              />
            </a>
          )}

          {/* File */}
          {message.file && (
            <div className="message-attachment">
              <div className="attachment-icon">
                <FileText size={19} />
              </div>

              <div className="attachment-info">
                <strong>
                  {message.file.name || "Attached file"}
                </strong>
                <span>Document attachment</span>
              </div>

              {message.file.url && (
                <a
                  href={message.file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="attachment-download"
                  title="Open attachment"
                  aria-label="Open attachment"
                >
                  <Download size={16} />
                </a>
              )}
            </div>
          )}

          {/* Timestamp and Delivery Status */}
          <div className="message-meta">
            <span>{message.time}</span>
            {renderStatus()}
          </div>
        </div>
      </div>
    </>
  );
};

export default MessageBubble;
