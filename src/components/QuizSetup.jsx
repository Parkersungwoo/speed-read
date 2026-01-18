import { useState } from 'react'
import { getQuizStats } from '../utils/quizStorage'
import './QuizPanel.css'

/**
 * Quiz setup screen - select number of questions
 */
export default function QuizSetup({ 
  docId, 
  wordsRead,
  onStart, 
  onCancel 
}) {
  const [questionCount, setQuestionCount] = useState(5)
  const stats = getQuizStats(docId)
  
  const questionOptions = [5, 10, 15]
  
  // Check if user has read enough to quiz
  const minWordsRequired = 100
  const canQuiz = wordsRead >= minWordsRequired
  
  return (
    <div className="quiz-setup">
      <h2 className="quiz-setup-title">Start a Quiz</h2>
      
      <p className="quiz-setup-description">
        Test your understanding of what you've read so far. 
        Questions will focus on effortful retrieval to strengthen long-term memory.
      </p>
      
      {!canQuiz ? (
        <div className="quiz-setup-warning">
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
            <path d="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z"/>
          </svg>
          <p>
            Please read at least {minWordsRequired} words before taking a quiz.
            <br />
            You've read {wordsRead} words so far.
          </p>
        </div>
      ) : (
        <>
          <div className="quiz-setup-progress">
            <span className="quiz-setup-progress-label">Content covered:</span>
            <span className="quiz-setup-progress-value">{wordsRead.toLocaleString()} words</span>
          </div>
          
          <div className="quiz-setup-options">
            <label className="quiz-setup-label">Number of questions:</label>
            <div className="quiz-setup-buttons">
              {questionOptions.map(count => (
                <button
                  key={count}
                  className={`quiz-setup-option ${questionCount === count ? 'selected' : ''}`}
                  onClick={() => setQuestionCount(count)}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
          
          {stats.totalSessions > 0 && (
            <div className="quiz-setup-stats">
              <h3 className="quiz-setup-stats-title">Your Progress</h3>
              <div className="quiz-setup-stats-grid">
                <div className="quiz-setup-stat">
                  <span className="quiz-setup-stat-value">{stats.totalSessions}</span>
                  <span className="quiz-setup-stat-label">Quizzes taken</span>
                </div>
                <div className="quiz-setup-stat">
                  <span className="quiz-setup-stat-value">{stats.accuracy}%</span>
                  <span className="quiz-setup-stat-label">Accuracy</span>
                </div>
                {stats.streak > 0 && (
                  <div className="quiz-setup-stat">
                    <span className="quiz-setup-stat-value">{stats.streak}</span>
                    <span className="quiz-setup-stat-label">Day streak</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
      
      <div className="quiz-setup-actions">
        <button 
          className="quiz-btn quiz-btn-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button 
          className="quiz-btn quiz-btn-primary"
          onClick={() => onStart(questionCount)}
          disabled={!canQuiz}
        >
          Start Quiz
        </button>
      </div>
    </div>
  )
}
