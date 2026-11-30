// Small AI Assistant chat box. The replies are demo text for now.
// Later, send the message to the backend (POST /api/ai/chat) and show the real reply.

import { useState } from "react";
import { Bot, Send } from "lucide-react";
import { chatQuickActions, chatReplies } from "../data/dashboardData";
import Panel from "./Panel";

export default function AiAssistantChat() {
  // All messages in the chat. The first one is the welcome message.
  const [messages, setMessages] = useState([
    { id: 1, from: "bot", text: "Hello Dr. Mehta! How can I assist you today?" },
  ]);

  // Text typed in the input box
  const [text, setText] = useState("");

  // Adds the doctor's message and the assistant's reply to the chat
  const sendMessage = (message) => {
    // Do nothing if the box is empty
    if (message.trim() === "") return;

    // Use a ready reply if we have one, otherwise a default reply
    let reply = "I am a demo assistant for now. The real AI will be connected with the backend soon.";
    if (chatReplies[message]) {
      reply = chatReplies[message];
    }

    const userMessage = { id: messages.length + 1, from: "user", text: message };
    const botMessage = { id: messages.length + 2, from: "bot", text: reply };

    setMessages([...messages, userMessage, botMessage]);
    setText("");
  };

  // Runs when the doctor presses Enter or the send button
  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(text);
  };

  return (
    <Panel>
      {/* Title */}
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-600">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">AI Assistant</p>
          <p className="flex items-center gap-1 text-xs text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online
          </p>
        </div>
      </div>

      {/* Messages: doctor on the right (blue), assistant on the left (light blue) */}
      <div className="max-h-56 space-y-2 overflow-y-auto">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.from === "user" ? "justify-end" : "justify-start"}`}>
            <p
              className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                message.from === "user" ? "bg-blue-600 text-white" : "bg-blue-50 text-slate-700"
              }`}
            >
              {message.text}
            </p>
          </div>
        ))}
      </div>

      {/* Quick buttons */}
      <div className="mt-3 flex flex-wrap gap-2">
        {chatQuickActions.map((action) => (
          <button
            key={action}
            onClick={() => sendMessage(action)}
            className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-100"
          >
            {action}
          </button>
        ))}
      </div>

      {/* Input box */}
      <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Ask me anything..."
          className="min-w-0 flex-1 text-xs placeholder:text-slate-400 focus:outline-none"
        />
        <button type="submit" aria-label="Send message" className="text-blue-600 hover:text-blue-700">
          <Send className="h-4 w-4" />
        </button>
      </form>
    </Panel>
  );
}
