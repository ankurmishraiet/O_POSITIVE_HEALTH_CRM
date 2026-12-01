
import React, { useRef, useState } from "react";
import {
  Paperclip,
  Image as ImageIcon,
  Send,
  X,
  FileText,
} from "lucide-react";

const MessageInput = ({ message, setMessage, onSend }) => {
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const textareaRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!message.trim() && !selectedFile) return;

    onSend?.(e);
    setSelectedFile(null);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      setSelectedFile(file);
    }

    e.target.value = "";
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
  };

  const handleTextChange = (e) => {
    setMessage(e.target.value);

    e.target.style.height = "auto";
    e.target.style.height =
      Math.min(e.target.scrollHeight, 120) + "px";
  };

  return (
    <>
      <style>{`
        .msg-input-wrapper {
          padding: 16px 22px 18px;
          background: #ffffff;
          border-top: 1px solid #edf0f5;
        }

        .msg-input-form {
          display: flex;
          align-items: flex-end;
          gap: 10px;
          padding: 10px 12px;
          background: #f7f9fc;
          border: 1px solid #e6ebf2;
          border-radius: 16px;
          transition: all 0.2s ease;
        }

        .msg-input-form:focus-within {
          background: #ffffff;
          border-color: #087bc1;
          box-shadow: 0 0 0 3px rgba(8,123,193,0.09);
        }

        .msg-attachment-btn {
          width: 40px;
          height: 40px;
          min-width: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 11px;
          background: transparent;
          color: #778399;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .msg-attachment-btn:hover {
          color: #087bc1;
          background: #eaf5fc;
        }

        .msg-textarea {
          flex: 1;
          min-width: 0;
          max-height: 120px;
          min-height: 40px;
          padding: 10px 4px;
          resize: none;
          outline: none;
          border: none;
          background: transparent;
          color: #263449;
          font-size: 14px;
          font-family: inherit;
          line-height: 20px;
        }

        .msg-textarea::placeholder {
          color: #9aa5b5;
        }

        .msg-send-btn {
          width: 42px;
          height: 42px;
          min-width: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          border-radius: 12px;
          color: white;
          background: linear-gradient(135deg, #087bc1, #123d83);
          cursor: pointer;
          box-shadow: 0 4px 10px rgba(8,123,193,0.2);
          transition: all 0.2s ease;
        }

        .msg-send-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 14px rgba(8,123,193,0.28);
        }

        .msg-send-btn:disabled {
          background: #dce3eb;
          box-shadow: none;
          cursor: not-allowed;
        }

        .msg-file-preview {
          display: flex;
          align-items: center;
          gap: 10px;
          max-width: 280px;
          margin-bottom: 10px;
          padding: 9px 12px;
          background: #f0f7fc;
          border: 1px solid #dcecf7;
          border-radius: 10px;
        }

        .msg-file-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: #dceefa;
          color: #087bc1;
          border-radius: 8px;
        }

        .msg-file-info {
          flex: 1;
          min-width: 0;
        }

        .msg-file-name {
          display: block;
          overflow: hidden;
          color: #263449;
          font-size: 12px;
          font-weight: 600;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .msg-file-size {
          display: block;
          margin-top: 3px;
          color: #8491a3;
          font-size: 11px;
        }

        .msg-remove-file {
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          background: transparent;
          color: #8290a2;
          cursor: pointer;
        }

        .msg-remove-file:hover {
          color: #ef4653;
        }

        .msg-input-hint {
          margin-top: 8px;
          padding-left: 5px;
          color: #a0aaba;
          font-size: 11px;
        }

        @media (max-width: 600px) {
          .msg-input-wrapper {
            padding: 12px;
          }

          .msg-input-form {
            gap: 5px;
            padding: 7px;
          }

          .msg-attachment-btn {
            width: 34px;
            min-width: 34px;
            height: 36px;
          }

          .msg-send-btn {
            width: 38px;
            min-width: 38px;
            height: 38px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .msg-input-form,
          .msg-attachment-btn,
          .msg-send-btn {
            transition: none;
          }
        }
      `}</style>

      <div className="msg-input-wrapper">
        {selectedFile && (
          <div className="msg-file-preview">
            <div className="msg-file-icon">
              {selectedFile.type.startsWith("image/") ? (
                <ImageIcon size={18} />
              ) : (
                <FileText size={18} />
              )}
            </div>

            <div className="msg-file-info">
              <span className="msg-file-name">
                {selectedFile.name}
              </span>

              <span className="msg-file-size">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </span>
            </div>

            <button
              type="button"
              className="msg-remove-file"
              onClick={handleRemoveFile}
              aria-label="Remove attachment"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <form
          className="msg-input-form"
          onSubmit={handleSubmit}
        >
          <input
            ref={fileInputRef}
            type="file"
            hidden
            onChange={handleFileChange}
          />

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleFileChange}
          />

          <button
            type="button"
            className="msg-attachment-btn"
            title="Attach file"
            aria-label="Attach file"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip size={19} />
          </button>

          <button
            type="button"
            className="msg-attachment-btn"
            title="Attach image"
            aria-label="Attach image"
            onClick={() => imageInputRef.current?.click()}
          >
            <ImageIcon size={19} />
          </button>

          <textarea
            ref={textareaRef}
            className="msg-textarea"
            placeholder="Type your message..."
            value={message}
            rows={1}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
          />

          <button
            type="submit"
            className="msg-send-btn"
            disabled={!message.trim() && !selectedFile}
            title="Send message"
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </form>

        <div className="msg-input-hint">
          Press Enter to send · Shift + Enter for a new line
        </div>
      </div>
    </>
  );
};

export default MessageInput;
