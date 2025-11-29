import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import UserLayout from '../../components/UserLayout';
import QuizQuestion from '../../components/QuizQuestion';
import { launchConfetti } from '../../utils/confetti';
import '../user/Quiz.css';

function RandomQuiz() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [questionCount, setQuestionCount] = useState(20);
  const [started, setStarted] = useState(false);

  async function startQuiz() {
    setLoading(true);
    try {
      const response = await api.get(`/quiz/random?count=${questionCount}`);
      setQuestions(response.data);
      setStarted(true);
    } catch (error) {
      console.error('Failed to load quiz:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAnswer(isCorrect, isClose = false) {
    // Full point for correct, half point for close
    if (isCorrect) {
      setScore(score + 1);
    } else if (isClose) {
      setScore(score + 0.5);
    }

    // Record answer
    await api.post('/user/answer', {
      questionId: questions[currentIndex].id,
      sectionId: questions[currentIndex].sectionId,
      correct: isCorrect,
      close: isClose
    });

    // Move to next question or complete
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCompleted(true);
      // Launch confetti if passed
      const finalScore = isCorrect ? score + 1 : (isClose ? score + 0.5 : score);
      const percentage = Math.round((finalScore / questions.length) * 100);
      if (percentage >= 70) {
        setTimeout(() => launchConfetti(), 300);
      }
    }
  }

  if (!started) {
    return (
      <UserLayout>
        <div className="quiz-container fade-in">
          <div className="completion-card">
            <div className="completion-icon">🎲</div>
            <h1>Random Challenge</h1>
            <p>Test your knowledge with random questions from all sections!</p>
            
            <div className="random-quiz-options">
              <label>
                <span>Number of questions:</span>
                <select 
                  value={questionCount} 
                  onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                  className="count-select"
                >
                  <option value="10">10 Questions</option>
                  <option value="20">20 Questions</option>
                  <option value="30">30 Questions</option>
                  <option value="50">50 Questions</option>
                </select>
              </label>
            </div>

            <button onClick={startQuiz} className="btn-retry" disabled={loading}>
              {loading ? 'Loading...' : 'Start Challenge'}
            </button>
            <button onClick={() => navigate('/user/home')} className="btn-continue" style={{ marginTop: '12px' }}>
              Back to Home
            </button>
          </div>
        </div>
      </UserLayout>
    );
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="loading">Loading challenge...</div>
      </UserLayout>
    );
  }

  if (completed) {
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 70;

    return (
      <UserLayout>
        <div className="quiz-container fade-in">
          <div className="completion-card">
            <div className="completion-icon">{passed ? '🎉' : '📚'}</div>
            <h1>{passed ? 'Fantastic!' : 'Good Effort!'}</h1>
            <div className="score-display">
              <div className="score-big">{score}/{questions.length}</div>
              <div className="score-percentage">{percentage}%</div>
            </div>
            <p>
              {passed
                ? 'You have excellent knowledge across all sections!'
                : 'Keep practicing to improve your score!'}
            </p>
            <div className="completion-actions">
              <button onClick={() => window.location.reload()} className="btn-retry">
                Try Another
              </button>
              <button onClick={() => navigate('/user/home')} className="btn-continue">
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="quiz-container fade-in">
        <div className="quiz-header">
          <button onClick={() => navigate('/user/home')} className="back-btn">
            ← Back
          </button>
          <h2>Random Challenge</h2>
          <div className="quiz-progress">
            {currentIndex + 1} of {questions.length}
          </div>
        </div>

        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div style={{ marginBottom: '12px', textAlign: 'center', color: 'white', fontWeight: 600 }}>
          Section: {questions[currentIndex].sectionName}
        </div>

        <QuizQuestion
          question={questions[currentIndex]}
          onAnswer={handleAnswer}
        />
      </div>
    </UserLayout>
  );
}

export default RandomQuiz;
