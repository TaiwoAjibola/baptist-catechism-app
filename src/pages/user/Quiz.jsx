import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import UserLayout from '../../components/UserLayout';
import QuizQuestion from '../../components/QuizQuestion';
import { launchConfetti } from '../../utils/confetti';
import './Quiz.css';

function Quiz() {
  const { sectionId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [sectionName, setSectionName] = useState('');

  useEffect(() => {
    loadQuiz();
  }, [sectionId]);

  async function loadQuiz() {
    try {
      const response = await api.get(`/quiz/section/${sectionId}`);
      setQuestions(response.data);
      
      // Get section name
      const sectionResponse = await api.get(`/sections/${sectionId}`);
      setSectionName(sectionResponse.data.section.name);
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
      sectionId: parseInt(sectionId),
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

  if (loading) {
    return (
      <UserLayout>
        <div className="loading">Loading quiz...</div>
      </UserLayout>
    );
  }

  if (questions.length === 0) {
    return (
      <UserLayout>
        <div className="quiz-container">
          <div className="empty-state">
            <h2>No questions available</h2>
            <p>This section doesn't have any questions yet.</p>
            <button onClick={() => navigate('/user/sections')}>
              Back to Sections
            </button>
          </div>
        </div>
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
            <h1>{passed ? 'Excellent Work!' : 'Keep Practicing!'}</h1>
            <div className="score-display">
              <div className="score-big">{score}/{questions.length}</div>
              <div className="score-percentage">{percentage}%</div>
            </div>
            <p>
              {passed
                ? 'You have a great understanding of this section!'
                : 'Review this section and try again to improve your score.'}
            </p>
            <div className="completion-actions">
              <button onClick={() => window.location.reload()} className="btn-retry">
                Try Again
              </button>
              <button onClick={() => navigate('/user/sections')} className="btn-continue">
                Back to Sections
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
          <button onClick={() => navigate('/user/sections')} className="back-btn">
            ← Back
          </button>
          <h2>{sectionName}</h2>
          <div className="quiz-progress">
            Question {currentIndex + 1} of {questions.length}
          </div>
        </div>

        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        <QuizQuestion
          question={questions[currentIndex]}
          onAnswer={handleAnswer}
        />
      </div>
    </UserLayout>
  );
}

export default Quiz;
