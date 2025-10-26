import React, { useState } from 'react';

const ChatGPT = () => {
  const [prompt, setPrompt] = useState('');
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!prompt.trim()) return;
    const newChat = [...chat, { role: 'user', content: prompt }];
    setChat(newChat);
    setPrompt('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Server error: ${res.status} - ${errorText}`);
      }

      const data = await res.json();
      setChat([...newChat, { role: 'assistant', content: data.response }]);
    } catch (error) {
      console.error('🧠 AI fetch error:', error.message);
      setChat([...newChat, { role: 'assistant', content: '🩺 ⚠️ Error getting AI response. Please try again.' }]);
    }

    setLoading(false);
  };

  const handleEnter = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="border rounded p-4 h-[400px] overflow-y-auto bg-white shadow">
        {chat.map((msg, index) => {
          const messageClass = msg.role === 'user' ? 'text-blue-600' : 'text-gray-700';
          return (
            <div key={index} className={`mb-3 ${messageClass}`}>
              <strong>{msg.role === 'user' ? 'You' : 'AI'}:</strong> {msg.content}
            </div>
          );
        })}
        {loading && <div className="text-gray-500 italic">AI is thinking...</div>}
      </div>
      <div className="mt-4 flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleEnter}
          placeholder="Type a medical question..."
          className="flex-1 border p-2 rounded"
        />
        <button onClick={sendMessage} className="bg-blue-600 text-white px-4 py-2 rounded">Send</button>
      </div>
    </div>
  );
};

export default ChatGPT;