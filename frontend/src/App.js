import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';
import { Send, Bot, User, Smile, Moon, Sun } from 'lucide-react'; // ⭐ Moon/Sun icons add kiye
import ReactMarkdown from 'react-markdown';
import EmojiPicker from 'emoji-picker-react';

function App() {
  const [input, setInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [darkMode, setDarkMode] = useState(false); // ⭐ Dark Mode state
  const [chat, setChat] = useState([
    {
      role: 'bot',
      text: 'Namaste! Main hoon VitalGuide Bharat. Aaj aap apni health ke baare mein kya poochna chahte hain?'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat]);

  const onEmojiClick = (emojiData) => {
    setInput((prev) => prev + emojiData.emoji);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    setShowEmojiPicker(false);

    const userMsg = { role: 'user', text: input };
    setChat(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/chat', {
        message: input
      });

      setChat(prev => [
        ...prev,
        {
          role: 'bot',
          text: res.data.reply,
          image: res.data.image || null,
          imageLoading: res.data.imageLoading || false,
          imageLoaded: false 
        }
      ]);
    } catch (err) {
      setChat(prev => [
        ...prev,
        { role: 'bot', text: 'Maaf kijiyega, lagta hai connection mein kuch dikkat hai.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    // ⭐ className mein dark-mode toggle add kiya
    <div className={`App ${darkMode ? 'dark-mode' : ''}`}>
      <div className="header">
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Bot size={24} style={{ marginRight: '10px' }} />
          joLLyHEALTH 💪
        </div>
        
        {/* ⭐ Theme Toggle Button */}
        <button 
          onClick={() => setDarkMode(!darkMode)} 
          className="theme-toggle"
          title="Toggle Theme"
        >
          {darkMode ? <Sun size={20} color="#ffb74d" /> : <Moon size={20} color="#4a148c" />}
        </button>
      </div>

      <div className="chat-window">
        {chat.map((msg, i) => (
          <div key={i} className={`bubble ${msg.role}`}>

            <div className="icon-label">
              {msg.role === 'bot' ? <Bot size={14} /> : <User size={14} />}
              <span>{msg.role === 'bot' ? ' Guide' : ' You'}</span>
            </div>

            <ReactMarkdown>{msg.text}</ReactMarkdown>

            {msg.imageLoading && !msg.imageLoaded && (
              <div className="image-container">
                <div className="typing-loader">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}

            {msg.image && (
              <div className="image-container">
                <img
                  src={msg.image}
                  alt="AI Visual"
                  className="chat-image"
                  onLoad={() => {
                    setChat(prev =>
                      prev.map((m, index) =>
                        index === i ? { ...m, imageLoaded: true } : m
                      )
                    );
                  }}
                  onError={(e) => {
                    setChat(prev =>
                      prev.map((m, index) =>
                        index === i ? { ...m, imageLoaded: true } : m
                      )
                    );
                    e.target.replaceWith(document.createTextNode('⚠️ Image load failed'));
                  }}
                />
                <p className="image-caption">AI Generated Visual</p>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="bubble bot">
            VitalGuide soch raha hai
            <div className="typing-loader">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="input-area">
        {showEmojiPicker && (
          <div className="emoji-picker-wrapper" style={{ position: 'absolute', bottom: '80px', left: '10px', zIndex: 1000 }}>
            <EmojiPicker 
              onEmojiClick={onEmojiClick} 
              theme={darkMode ? "dark" : "light"} // ⭐ Emoji picker theme sync
              height={350} 
              width={300} 
            />
          </div>
        )}

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your health query..."
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />

        <button className="emoji-button" onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
          <Smile size={24} color={showEmojiPicker ? "#6a1b9a" : "#888"} />
        </button>

        <button onClick={sendMessage} className="send-btn">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}

export default App;