import { getQuestionTypeLabel, getDifficultyLabel } from '../utils/quizGenerator'
import './QuizPanel.css'

/**
 * Quiz results summary screen
 */
export default function QuizResults({ 
  results, 
  totalQuestions,
  onClose,
  onRetry
}) {
  const correctCount = results.filter(r => r.correct).length
  const accuracy = Math.round((correctCount / totalQuestions) * 100)
  
  // Group results by difficulty
  const byDifficulty = {
    easy: results.filter(r => r.difficulty === 'easy'),
    medium: results.filter(r => r.difficulty === 'medium'),
    hard: results.filter(r => r.difficulty === 'hard')
  }
  
  // Group results by type
  const byType = {}
  for (const result of results) {
    if (!byType[result.type]) {
      byType[result.type] = []
    }
    byType[result.type].push(result)
  }
  
  // Calculate accuracy by difficulty
  const difficultyStats = Object.entries(byDifficulty)
    .filter(([, items]) => items.length > 0)
    .map(([difficulty, items]) => ({
      difficulty,
      total: items.length,
      correct: items.filter(r => r.correct).length,
      accuracy: Math.round((items.filter(r => r.correct).length / items.length) * 100)
    }))
  
  // Get feedback message based on performance
  const getFeedbackMessage = () => {
    if (accuracy >= 90) {
      return "Excellent! Your comprehension is strong."
    } else if (accuracy >= 70) {
      return "Good work! Keep practicing to strengthen retention."
    } else if (accuracy >= 50) {
      return "Decent effort. Consider re-reading some sections."
    } else {
      return "This material needs more review. That's okay - struggle strengthens learning!"
    }
  }
  
  // Get concepts that need work
  const weakConcepts = results
    .filter(r => !r.correct)
    .map(r => r.concept)
    .filter(Boolean)
  
  return (
    <div className="quiz-results">
      <div className="quiz-results-header">
        <h2 className="quiz-results-title">Quiz Complete</h2>
      </div>
      
      <div className="quiz-results-score">
        <div className="quiz-results-score-circle">
          <span className="quiz-results-score-value">{accuracy}%</span>
          <span className="quiz-results-score-label">
            {correctCount} of {totalQuestions} correct
          </span>
        </div>
        <p className="quiz-results-feedback">{getFeedbackMessage()}</p>
      </div>
      
      {difficultyStats.length > 0 && (
        <div className="quiz-results-breakdown">
          <h3 className="quiz-results-section-title">Performance by Difficulty</h3>
          <div className="quiz-results-difficulty-grid">
            {difficultyStats.map(({ difficulty, total, correct, accuracy: acc }) => (
              <div key={difficulty} className="quiz-results-difficulty-item">
                <span className={`quiz-difficulty quiz-difficulty-${difficulty}`}>
                  {getDifficultyLabel(difficulty)}
                </span>
                <span className="quiz-results-difficulty-score">
                  {correct}/{total} ({acc}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {Object.keys(byType).length > 1 && (
        <div className="quiz-results-breakdown">
          <h3 className="quiz-results-section-title">Performance by Question Type</h3>
          <div className="quiz-results-type-list">
            {Object.entries(byType).map(([type, items]) => {
              const typeCorrect = items.filter(r => r.correct).length
              const typeAcc = Math.round((typeCorrect / items.length) * 100)
              return (
                <div key={type} className="quiz-results-type-item">
                  <span className="quiz-results-type-name">
                    {getQuestionTypeLabel(type)}
                  </span>
                  <span className="quiz-results-type-score">
                    {typeCorrect}/{items.length} ({typeAcc}%)
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
      
      {weakConcepts.length > 0 && (
        <div className="quiz-results-weak">
          <h3 className="quiz-results-section-title">Concepts to Review</h3>
          <ul className="quiz-results-weak-list">
            {weakConcepts.slice(0, 5).map((concept, i) => (
              <li key={i} className="quiz-results-weak-item">
                {concept}
              </li>
            ))}
          </ul>
          <p className="quiz-results-weak-hint">
            These concepts may benefit from additional reading or practice.
          </p>
        </div>
      )}
      
      <div className="quiz-results-actions">
        <button 
          className="quiz-btn quiz-btn-secondary"
          onClick={onClose}
        >
          Done
        </button>
        <button 
          className="quiz-btn quiz-btn-primary"
          onClick={onRetry}
        >
          Take Another Quiz
        </button>
      </div>
    </div>
  )
}
