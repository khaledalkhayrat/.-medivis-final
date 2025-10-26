
import React, { useState } from "react";
import { FaUser, FaPaperPlane, FaCamera, FaFileUpload } from "react-icons/fa";
import axios from "axios";

const MedicalAssistantLayout = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!inputMessage.trim()) return;
    const newMessages = [...messages, { text: inputMessage, sender: "user" }];
    setMessages(newMessages);
    setInputMessage("");
    setLoading(true);
    try {
      const response = await axios.post("/api/ai/ask", {
        prompt: inputMessage,
      });
      const aiText = response.data.message;
      setMessages((prev) => [...prev, { text: aiText, sender: "ai" }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { text: "⚠️ Error getting AI response.", sender: "ai" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMessages((prev) => [...prev, { text: `📄 Uploaded: ${file.name}`, sender: "user" }]);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await axios.post("/api/ai/upload", formData);
      setMessages((prev) => [...prev, { text: response.data.message, sender: "ai" }]);
    } catch (error) {
      setMessages((prev) => [...prev, { text: "🩺 ⚠️ File upload failed.", sender: "ai" }]);
    }
  };

  const handleCameraCapture = () => {
    document.getElementById("cameraInput").click();
  };

  return (
    <div className="flex h-screen">
      <div className="w-64 bg-white border-r p-4 flex flex-col justify-between">
        <div>
          <button className="bg-purple-500 text-white w-full py-2 rounded mb-4 font-semibold">
            + New Chat
          </button>
        </div>
        <div className="flex items-center justify-between border-t pt-4">
          <div className="flex items-center space-x-2">
            <FaUser className="text-purple-500" />
            <span>Guest</span>
          </div>
          <button className="text-sm text-gray-600">Login</button>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-gray-50">
        <div className="text-center mt-6">
          <h2 className="text-xl font-semibold text-purple-600">Welcome to MediVista</h2>
          <p className="text-gray-600 mt-2">
            Ask me about symptoms, treatments, or upload medical reports for analysis.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`mb-2 ${msg.sender === "user" ? "text-right" : "text-left"}`}>
              <div
                className={`inline-block px-4 py-2 rounded-lg ${
                  msg.sender === "user" ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && <div className="text-gray-500 italic">MediVista is thinking...</div>}
        </div>

        <div className="p-4 border-t flex items-center space-x-2">
          <input
            type="text"
            placeholder="Describe your symptoms or ask a medical question..."
            className="flex-1 p-2 border rounded"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="cameraInput"
          />
          <button onClick={handleCameraCapture}>
            <FaCamera className="text-gray-600 text-lg" />
          </button>
          <label htmlFor="fileUpload">
            <FaFileUpload className="text-gray-600 text-lg cursor-pointer" />
          </label>
          <input type="file" id="fileUpload" onChange={handleFileUpload} className="hidden" />
          <button
            className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded"
            onClick={handleSend}
          >
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MedicalAssistantLayout;
