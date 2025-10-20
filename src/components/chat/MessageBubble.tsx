// components/chat/MessageBubble.tsx
import React from "react";
import { User, Bot, Code } from "lucide-react";
import { ChatMessage } from "../../types";
// import { formatDateTime } from "../../utils/formatters";

interface MessageBubbleProps {
  message: ChatMessage;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex space-x-3 max-w-3xl ${
          isUser ? "flex-row-reverse space-x-reverse" : "flex-row"
        }`}
      >
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
            isUser ? "bg-blue-600" : "bg-slate-700"
          }`}
        >
          {isUser ? (
            <User className="w-4 h-4 text-white" />
          ) : (
            <Bot className="w-4 h-4 text-white" />
          )}
        </div>

        <div
          className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
        >
          <div
            className={`rounded-lg px-4 py-3 ${
              isUser ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-900"
            }`}
          >
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          </div>

          {message.sqlQuery && (
            <div className="mt-2 p-3 bg-slate-900 rounded-lg text-xs font-mono text-green-400 max-w-full overflow-x-auto">
              <div className="flex items-center space-x-2 mb-2">
                <Code className="w-3 h-3" />
                <span className="text-slate-400">SQL Query:</span>
              </div>
              <pre className="whitespace-pre-wrap">{message.sqlQuery}</pre>
            </div>
          )}

          {message.error && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              <strong>Error:</strong> {message.error}
            </div>
          )}

          <span className="text-xs text-slate-500 mt-1">
            {formatDateTime(message.timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
