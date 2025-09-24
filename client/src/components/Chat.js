import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [streamingMsgId, setStreamingMsgId] = useState(null);
  const [streamedText, setStreamedText] = useState('');

  useEffect(() => {
    if (!token) {
      // Simple login sim; in prod, add form
      const username = prompt('Username:');
      const password = prompt('Password:');
      axios.post('/api/auth/login', { username, password })
        .then(res => {
          localStorage.setItem('token', res.data.token);
          setToken(res.data.token);
        });
    }
  }, [token]);

  const sendMessage = async () => {
    if (!input || !token) return;
    const res = await axios.post('/api/chat/message', { text: input }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setMessages([...messages, { text: input, response: res.data.response, risk: res.data.riskDetected }]);
    setInput('');
    if (!res.data.riskDetected) {
      setStreamingMsgId(Date.now()); // Temp ID for stream
      streamResponse();
    }
  };

  const streamResponse = () => {
    const eventSource = new EventSource(`/api/chat/stream/${streamingMsgId}`);
    eventSource.onmessage = (event) => {
      if (event.data === '[DONE]') {
        eventSource.close();
        setStreamedText('');
      } else {
        setStreamedText(prev => prev + event.data + ' ');
      }
    };
    eventSource.onerror = (err) => {
      console.error('SSE error:', err);
      eventSource.close();
    };
  };

  return (
    <div>
      <div style={{ height: '400px', overflowY: 'scroll', border: '1px solid #ccc', padding: '10px' }}>
        {messages.map((msg, i) => (
          <div key={i}>
            <p><strong>You:</strong> {msg.text}</p>
            <p><strong>App:</strong> {msg.response}</p>
            {msg.risk && <p style={{ color: 'red' }}>* Alert: Resources provided *</p>}
          </div>
        ))}
        {streamedText && <p><strong>App (streaming):</strong> {streamedText}</p>}
      </div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Share your thoughts..."
        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
};

export default Chat;