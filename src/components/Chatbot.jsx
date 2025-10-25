// src/components/Chatbot.jsx

import React, { useState } from "react";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi Virat! Ask me anything eco-friendly 🌱" },
  ]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { sender: "user", text: input };
    const botMsg = {
      sender: "bot",
      text: generateBotReply(input),
    };
    setMessages([...messages, userMsg, botMsg]);
    setInput("");
  };

  const generateBotReply = (text) => {
    if (text.toLowerCase().includes("vegan")) return "Let me check the ingredients for you…";
    if (text.toLowerCase().includes("plastic")) return "Try compostable packaged snacks like Terra Chips!";
    return "I'll look into that for you!";
  };

  return (
    <div className="fixed bottom-4 right-4 w-72">
      <button
        onClick={() => setOpen(!open)}
        className="bg-green-600 text-white px-4 py-2 rounded shadow"
      >
        {open ? "Close Chat" : "Eco Chat 💬"}
      </button>

      {open && (
        <div className="bg-white border rounded shadow mt-2 p-2 h-80 flex flex-col">
          <div className="flex-1 overflow-y-auto mb-2">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`mb-1 text-sm ${msg.sender === "bot" ? "text-green-700" : "text-gray-800 text-right"
                  }`}
              >
                {msg.text}
              </div>
            ))}
          </div>
          <div className="flex">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 border rounded px-2 py-1 text-sm"
              placeholder="Ask something..."
            />
            <button
              onClick={handleSend}
              className="bg-green-600 text-white px-2 ml-1 rounded text-sm"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
