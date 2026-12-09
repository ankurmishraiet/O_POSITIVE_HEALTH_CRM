import { useEffect, useRef, useState } from "react";
import { Bot, Send } from "lucide-react";
import { askAssistant } from "../../../services/CrmAiService";
import Panel from "./Panel";

const QUICK_ACTIONS = ["Today's summary", "Hot leads", "Missed follow-ups", "Today's appointments"];
const WELCOME = { id: 1, from: "bot", text: "Hello! Ask me about today's appointments, leads or follow-ups." };

export default function AiAssistantChat() {
  const [messages, setMessages] = useState([WELCOME]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const addMessage = (from, body) => setMessages((list) => [...list, { id: list.length + 1, from, text: body }]);

  const sendMessage = async (message) => {
    const question = message.trim();
    if (!question || sending) return;

    // Earlier messages give the AI context; the welcome text is skipped
    const history = messages.slice(1).map(({ from, text: body }) => ({ from, text: body }));

    addMessage("user", question);
    setText("");
    setSending(true);
    try {
      const { reply } = await askAssistant(question, history);
      addMessage("bot", reply);
    } catch (e) {
      addMessage("bot", e.message);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(text);
  };

  return (
    <Panel>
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

      <div ref={listRef} className="max-h-56 space-y-2 overflow-y-auto">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.from === "user" ? "justify-end" : "justify-start"}`}>
            <p
              className={`max-w-[85%] whitespace-pre-line rounded-xl px-3 py-2 text-xs ${
                message.from === "user" ? "bg-blue-600 text-white" : "bg-blue-50 text-slate-700"
              }`}
            >
              {message.text}
            </p>
          </div>
        ))}
        {sending && <p className="w-fit animate-pulse rounded-xl bg-blue-50 px-3 py-2 text-xs text-slate-500">Thinking...</p>}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action}
            onClick={() => sendMessage(action)}
            disabled={sending}
            className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-600 hover:text-white disabled:opacity-60"
          >
            {action}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 transition focus-within:border-blue-400">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Ask me anything..."
          maxLength={1000}
          className="min-w-0 flex-1 text-xs placeholder:text-slate-400 focus:outline-none"
        />
        <button type="submit" disabled={sending} aria-label="Send message" className="text-blue-600 hover:text-blue-700 disabled:opacity-50">
          <Send className="h-4 w-4" />
        </button>
      </form>
    </Panel>
  );
}
