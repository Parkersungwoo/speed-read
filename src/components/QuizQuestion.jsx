import { useState } from 'react'
import { getQuestionTypeLabel, getDifficultyLabel } from '../utils/quizGenerator'
import './QuizPanel.css'

/**
 * Individual quiz question display
 * Shows question, allows reveal, and self-grading
 */
export default function QuizQuestion({ 
  question, 
  questionNumber, 
  totalQuestions,
  onAnswer 
}) {
  const [isRevealed, setIsRevealed] = useState(false)
  const [userThinking, setUserThinking] = useState('')
  
  const handleReveal = () => {
    setIsRevealed(true)
  }
  
  const handleGrade = (correct) => {
    onAnswer({
      questionId: question.id,
      concept: question.concept,
      type: question.type,
      difficulty: question.difficulty,
      correct,
      userThinking: userThinking.trim() || null
    })
  }
  
  return (
    <div className="quiz-question">
      <div className="quiz-question-header">
        <span className="quiz-question-number">
          Question {questionNumber} of {totalQuestions}
        </span>
        <div className="quiz-question-meta">
          <span className={`quiz-difficulty quiz-difficulty-${question.difficulty}`}>
            {getDifficultyLabel(question.difficulty)}
          </span>
          <span className="quiz-type">
            {getQuestionTypeLabel(question.type)}
          </span>
        </div>
      </div>
      
      <div className="quiz-question-content">
        <p className="quiz-question-text">{question.question}</p>
        
        {!isRevealed && (
          <div className="quiz-thinking-section">
            <label className="quiz-thinking-label">
              Take a moment to think about your answer:
            </label>
            <textarea
              className="quiz-thinking-input"
              placeholder="Optional: Write your thoughts here before revealing the answer..."
              value={userThinking}
              onChange={(e) => setUserThinking(e.target.value)}
              rows={4}
            />
            <p className="quiz-thinking-hint">
              Writing your thoughts strengthens memory through active retrieval.
            </p>
          </div>
        )}
        
        {isRevealed && (
          <div className="quiz-answer-section">
            <h3 className="quiz-answer-label">Answer</h3>
            <div className="quiz-answer-content">
              {question.answer.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            
            {userThinking && (
              <div className="quiz-user-thinking">
                <h4 className="quiz-user-thinking-label">Your thoughts:</h4>
                <p className="quiz-user-thinking-content">{userThinking}</p>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="quiz-question-actions">
        {!isRevealed ? (
          <button 
            className="quiz-btn quiz-btn-primary quiz-btn-large"
            onClick={handleReveal}
          >
            Reveal Answer
          </button>
        ) : (
          <div className="quiz-grade-section">
            <p className="quiz-grade-prompt">How did you do?</p>
            <div className="quiz-grade-buttons">
              <button 
                className="quiz-btn quiz-btn-incorrect"
                onClick={() => handleGrade(false)}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
                </svg>
                I missed it
              </button>
              <button 
                className="quiz-btn quiz-btn-correct"
                onClick={() => handleGrade(true)}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/>
                </svg>
                I got it
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
