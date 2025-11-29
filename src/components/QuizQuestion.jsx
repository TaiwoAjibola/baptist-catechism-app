import React, { useState } from 'react';
import { launchCorrectAnswerEffect } from '../utils/confetti';
import { matchAnswer, getHint } from '../utils/answerMatcher';
import './QuizQuestion.css';

function QuizQuestion({ question, onAnswer }) {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [answerResult, setAnswerResult] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [hint, setHint] = useState('');

  function handleMultipleChoice(option) {
    if (showFeedback) return;

    setSelectedAnswer(option);
    setShowFeedback(true);

    const isCorrect = option.isCorrect;
    
    if (isCorrect) {
      launchCorrectAnswerEffect();
    }

    setTimeout(() => {
      onAnswer(isCorrect);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setShowHint(false);
    }, 1500);
  }

  function handleFillBlank() {
    if (showFeedback) return;

    // Use smart answer matching
    const result = matchAnswer(userInput.trim(), question.correctAnswer);
    setAnswerResult(result);
    setShowFeedback(true);

    if (result.isCorrect) {
      launchCorrectAnswerEffect();
    }

    setTimeout(() => {
      // Give partial credit for close answers (50% of points)
      onAnswer(result.isCorrect, result.isClose);
      setUserInput('');
      setShowFeedback(false);
      setAnswerResult(null);
      setShowHint(false);
    }, result.isCorrect ? 1500 : 2500); // Show longer for wrong answers so user can read feedback
  }

  function handleGetHint() {
    const hintText = getHint(question.correctAnswer);
    setHint(hintText);
    setShowHint(true);
  }

  if (question.type === 'multiple_choice') {
    return (
      <div className={`question-card ${showFeedback ? (selectedAnswer?.isCorrect ? 'correct' : 'wrong') : ''}`}>
        <div className="question-text">
          <h3>{question.question}</h3>
        </div>

        <div className="options-grid">
          {question.options?.map((option, index) => (
            <button
              key={index}
              className={`option-btn ${
                selectedAnswer === option
                  ? option.isCorrect
                    ? 'correct'
                    : 'wrong'
                  : showFeedback && option.isCorrect
                  ? 'correct'
                  : ''
              }`}
              onClick={() => handleMultipleChoice(option)}
              disabled={showFeedback}
            >
              <span className="option-label">{option.label}</span>
              <span className="option-text">{option.text}</span>
            </button>
          ))}
        </div>

        {showFeedback && (
          <div className={`feedback ${selectedAnswer?.isCorrect ? 'correct' : 'wrong'}`}>
            {selectedAnswer?.isCorrect ? (
              <>
                <span className="feedback-icon">✓</span>
                <span>Correct! Well done!</span>
              </>
            ) : (
              <>
                <span className="feedback-icon">✗</span>
                <span>The correct answer is: {question.correctAnswer}</span>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  // Fill in the blank with smart matching
  return (
    <div className={`question-card ${showFeedback ? (answerResult?.isCorrect ? 'correct' : answerResult?.isClose ? 'close' : 'wrong') : ''}`}>
      <div className="question-text">
        <h3>{question.question}</h3>
      </div>

      {showHint && hint && !showFeedback && (
        <div className="hint-box">
          {hint}
        </div>
      )}

      <div className="fill-blank-input">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Type your answer here..."
          disabled={showFeedback}
          onKeyPress={(e) => e.key === 'Enter' && !showFeedback && userInput.trim() && handleFillBlank()}
          autoFocus
        />
        <div className="input-actions">
          {!showFeedback && !showHint && (
            <button
              onClick={handleGetHint}
              className="hint-btn"
              title="Get a hint"
            >
              💡
            </button>
          )}
          <button
            onClick={handleFillBlank}
            disabled={showFeedback || !userInput.trim()}
            className="submit-btn"
          >
            Submit
          </button>
        </div>
      </div>

      {showFeedback && answerResult && (
        <div className={`feedback ${answerResult.isCorrect ? 'correct' : answerResult.isClose ? 'close' : 'wrong'}`}>
          <span className="feedback-icon">
            {answerResult.isCorrect ? '✓' : answerResult.isClose ? '≈' : '✗'}
          </span>
          <span className="feedback-text">{answerResult.feedback}</span>
          {answerResult.confidence > 0 && answerResult.confidence < 1 && (
            <div className="confidence-bar">
              <div 
                className="confidence-fill" 
                style={{ width: `${answerResult.confidence * 100}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default QuizQuestion;
