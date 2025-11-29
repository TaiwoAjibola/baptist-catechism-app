import { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/AdminLayout';
import './AITools.css';

const API_URL = 'http://localhost:3001/api';

function AITools() {
  const [aiStatus, setAiStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('status');
  
  // Form states
  const [question, setQuestion] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  
  // Results
  const [variants, setVariants] = useState([]);
  const [distractors, setDistractors] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [hint, setHint] = useState('');
  const [explanation, setExplanation] = useState('');
  const [fillBlank, setFillBlank] = useState('');
  
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    checkAIStatus();
  }, []);

  const checkAIStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/ai/status`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAiStatus(response.data);
    } catch (error) {
      console.error('Failed to check AI status:', error);
      setAiStatus({ available: false });
    } finally {
      setLoading(false);
    }
  };

  const generateVariants = async () => {
    if (!question || !correctAnswer) return;
    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/ai/generate-variants`, 
        { question, correctAnswer, count: 3 },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setVariants(response.data.variants || []);
    } catch (error) {
      console.error('Failed to generate variants:', error);
    } finally {
      setGenerating(false);
    }
  };

  const generateDistractors = async () => {
    if (!question || !correctAnswer) return;
    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/ai/generate-distractors`, 
        { question, correctAnswer, count: 3 },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setDistractors(response.data.distractors || []);
    } catch (error) {
      console.error('Failed to generate distractors:', error);
    } finally {
      setGenerating(false);
    }
  };

  const evaluateAnswer = async () => {
    if (!correctAnswer || !userAnswer) return;
    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/ai/evaluate-answer`, 
        { question, correctAnswer, userAnswer },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setEvaluation(response.data);
    } catch (error) {
      console.error('Failed to evaluate answer:', error);
    } finally {
      setGenerating(false);
    }
  };

  const generateHint = async () => {
    if (!correctAnswer) return;
    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/ai/generate-hint`, 
        { question, correctAnswer },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setHint(response.data.hint || '');
    } catch (error) {
      console.error('Failed to generate hint:', error);
    } finally {
      setGenerating(false);
    }
  };

  const generateExplanation = async () => {
    if (!question || !correctAnswer) return;
    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/ai/generate-explanation`, 
        { question, correctAnswer },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setExplanation(response.data.explanation || '');
    } catch (error) {
      console.error('Failed to generate explanation:', error);
    } finally {
      setGenerating(false);
    }
  };

  const generateFillBlank = async () => {
    if (!question || !correctAnswer) return;
    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/ai/generate-fill-blank`, 
        { question, correctAnswer },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setFillBlank(response.data.fillBlank || '');
    } catch (error) {
      console.error('Failed to generate fill-blank:', error);
    } finally {
      setGenerating(false);
    }
  };

  const sendChatMessage = async () => {
    if (!chatMessage.trim()) return;
    
    const userMsg = chatMessage;
    setChatMessage('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    
    setGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/ai/chat`, 
        { message: userMsg, history: chatHistory },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setChatHistory(prev => [...prev, { role: 'assistant', content: response.data.response }]);
    } catch (error) {
      console.error('Failed to send chat message:', error);
      setChatHistory(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="ai-tools-page">
          <div className="loading-ai">
            <span className="loading-icon">🤖</span>
            <p>Checking AI status...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="ai-tools-page">
      <div className="ai-header">
        <h1>🤖 AI Tools</h1>
        <p>Powered by Ollama - Local AI for question generation and evaluation</p>
      </div>

      <div className="ai-tabs">
        <button 
          className={`ai-tab ${activeTab === 'status' ? 'active' : ''}`}
          onClick={() => setActiveTab('status')}
        >
          Status
        </button>
        <button 
          className={`ai-tab ${activeTab === 'generate' ? 'active' : ''}`}
          onClick={() => setActiveTab('generate')}
        >
          Generate Content
        </button>
        <button 
          className={`ai-tab ${activeTab === 'evaluate' ? 'active' : ''}`}
          onClick={() => setActiveTab('evaluate')}
        >
          Evaluate Answers
        </button>
        <button 
          className={`ai-tab ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          AI Chat
        </button>
      </div>

      <div className="ai-content">
        {activeTab === 'status' && (
          <div className="ai-status-panel">
            <div className={`status-card ${aiStatus?.available ? 'available' : 'unavailable'}`}>
              <div className="status-icon">
                {aiStatus?.available ? '✅' : '❌'}
              </div>
              <div className="status-info">
                <h3>Ollama Status</h3>
                <p>{aiStatus?.available ? 'Connected and running' : 'Not available'}</p>
              </div>
            </div>

            {aiStatus?.available ? (
              <>
                <div className="info-card">
                  <h4>Default Model</h4>
                  <p className="model-name">{aiStatus.defaultModel}</p>
                </div>

                <div className="info-card">
                  <h4>Available Models</h4>
                  {aiStatus.models?.length > 0 ? (
                    <ul className="models-list">
                      {aiStatus.models.map((model, idx) => (
                        <li key={idx}>
                          <span className="model-name">{model.name}</span>
                          <span className="model-size">{(model.size / 1e9).toFixed(1)} GB</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No models found. Run: <code>ollama pull llama3.2</code></p>
                  )}
                </div>
              </>
            ) : (
              <div className="setup-instructions">
                <h4>Setup Instructions</h4>
                <ol>
                  <li>Install Ollama from <a href="https://ollama.ai/download" target="_blank" rel="noopener noreferrer">ollama.ai</a></li>
                  <li>Open Terminal and run: <code>ollama serve</code></li>
                  <li>Pull a model: <code>ollama pull llama3.2</code></li>
                  <li>Refresh this page</li>
                </ol>
              </div>
            )}

            <button className="refresh-btn" onClick={checkAIStatus}>
              🔄 Refresh Status
            </button>
          </div>
        )}

        {activeTab === 'generate' && (
          <div className="ai-generate-panel">
            <div className="input-section">
              <div className="input-group">
                <label>Question</label>
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Enter a catechism question..."
                  rows={3}
                />
              </div>
              <div className="input-group">
                <label>Correct Answer</label>
                <input
                  type="text"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="Enter the correct answer..."
                />
              </div>
            </div>

            <div className="generate-buttons">
              <button onClick={generateVariants} disabled={generating || !aiStatus?.available}>
                {generating ? '⏳' : '🔄'} Generate Variants
              </button>
              <button onClick={generateDistractors} disabled={generating || !aiStatus?.available}>
                {generating ? '⏳' : '❓'} Generate Wrong Options
              </button>
              <button onClick={generateHint} disabled={generating || !aiStatus?.available}>
                {generating ? '⏳' : '💡'} Generate Hint
              </button>
              <button onClick={generateExplanation} disabled={generating || !aiStatus?.available}>
                {generating ? '⏳' : '📖'} Generate Explanation
              </button>
              <button onClick={generateFillBlank} disabled={generating || !aiStatus?.available}>
                {generating ? '⏳' : '✏️'} Generate Fill-in-Blank
              </button>
            </div>

            <div className="results-section">
              {variants.length > 0 && (
                <div className="result-card">
                  <h4>🔄 Question Variants</h4>
                  <ul>
                    {variants.map((v, idx) => (
                      <li key={idx}>{v}</li>
                    ))}
                  </ul>
                </div>
              )}

              {distractors.length > 0 && (
                <div className="result-card">
                  <h4>❓ Wrong Answer Options</h4>
                  <ul>
                    {distractors.map((d, idx) => (
                      <li key={idx}>{d}</li>
                    ))}
                  </ul>
                </div>
              )}

              {hint && (
                <div className="result-card">
                  <h4>💡 Hint</h4>
                  <p>{hint}</p>
                </div>
              )}

              {explanation && (
                <div className="result-card">
                  <h4>📖 Explanation</h4>
                  <p>{explanation}</p>
                </div>
              )}

              {fillBlank && (
                <div className="result-card">
                  <h4>✏️ Fill-in-the-Blank</h4>
                  <p>{fillBlank}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'evaluate' && (
          <div className="ai-evaluate-panel">
            <div className="input-section">
              <div className="input-group">
                <label>Question (optional)</label>
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Enter the question for context..."
                  rows={2}
                />
              </div>
              <div className="input-group">
                <label>Correct Answer</label>
                <input
                  type="text"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="Enter the correct answer..."
                />
              </div>
              <div className="input-group">
                <label>User's Answer</label>
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Enter the answer to evaluate..."
                />
              </div>
            </div>

            <button 
              className="evaluate-btn"
              onClick={evaluateAnswer} 
              disabled={generating || !correctAnswer || !userAnswer}
            >
              {generating ? '⏳ Evaluating...' : '🎯 Evaluate Answer'}
            </button>

            {evaluation && (
              <div className={`evaluation-result ${evaluation.isCorrect ? 'correct' : evaluation.isClose ? 'close' : 'wrong'}`}>
                <div className="eval-icon">
                  {evaluation.isCorrect ? '✅' : evaluation.isClose ? '🟡' : '❌'}
                </div>
                <div className="eval-details">
                  <h4>{evaluation.isCorrect ? 'Correct!' : evaluation.isClose ? 'Close!' : 'Incorrect'}</h4>
                  <p>{evaluation.feedback}</p>
                  <div className="confidence-bar">
                    <div 
                      className="confidence-fill"
                      style={{ width: `${(evaluation.confidence || 0) * 100}%` }}
                    />
                  </div>
                  <span className="confidence-label">
                    Confidence: {Math.round((evaluation.confidence || 0) * 100)}%
                  </span>
                  {evaluation.aiEvaluated && (
                    <span className="ai-badge">🤖 AI Evaluated</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="ai-chat-panel">
            <div className="chat-messages">
              {chatHistory.length === 0 && (
                <div className="chat-empty">
                  <span>🤖</span>
                  <p>Ask me anything about the Baptist Catechism!</p>
                </div>
              )}
              {chatHistory.map((msg, idx) => (
                <div key={idx} className={`chat-message ${msg.role}`}>
                  <div className="message-avatar">
                    {msg.role === 'user' ? '👤' : '🤖'}
                  </div>
                  <div className="message-content">
                    {msg.content}
                  </div>
                </div>
              ))}
              {generating && (
                <div className="chat-message assistant">
                  <div className="message-avatar">🤖</div>
                  <div className="message-content typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
            </div>

            <div className="chat-input-area">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                placeholder="Ask about catechism topics..."
                disabled={!aiStatus?.available || generating}
              />
              <button 
                onClick={sendChatMessage}
                disabled={!aiStatus?.available || generating || !chatMessage.trim()}
              >
                Send
              </button>
            </div>

            {!aiStatus?.available && (
              <div className="chat-unavailable">
                AI chat requires Ollama to be running.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    </AdminLayout>
  );
}

export default AITools;
