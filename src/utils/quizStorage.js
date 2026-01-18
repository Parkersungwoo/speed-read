/**
 * Quiz Storage
 * 
 * Handles persistence of quiz questions, history, and performance tracking.
 * Designed to support future spaced repetition scheduling.
 */

const QUIZ_HISTORY_KEY = 'speed-read-quiz-history'
const QUIZ_QUESTIONS_KEY = 'speed-read-quiz-questions'

// ============ QUIZ HISTORY ============

/**
 * Get all quiz history
 * @returns {Object} - Map of docId to array of quiz sessions
 */
function getAllQuizHistory() {
  try {
    const data = localStorage.getItem(QUIZ_HISTORY_KEY)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

/**
 * Save all quiz history
 * @param {Object} history
 */
function saveAllQuizHistory(history) {
  try {
    localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(history))
  } catch (e) {
    console.error('Failed to save quiz history:', e)
  }
}

/**
 * Get quiz history for a specific document
 * @param {string} docId - Document ID
 * @returns {Array<QuizSession>}
 */
export function getQuizHistory(docId) {
  const allHistory = getAllQuizHistory()
  return allHistory[docId] || []
}

/**
 * Save a completed quiz session
 * @param {string} docId - Document ID
 * @param {QuizSession} session - The quiz session data
 */
export function saveQuizSession(docId, session) {
  const allHistory = getAllQuizHistory()
  
  if (!allHistory[docId]) {
    allHistory[docId] = []
  }
  
  allHistory[docId].push({
    ...session,
    completedAt: new Date().toISOString()
  })
  
  // Keep only last 50 sessions per document
  if (allHistory[docId].length > 50) {
    allHistory[docId] = allHistory[docId].slice(-50)
  }
  
  saveAllQuizHistory(allHistory)
  
  // Also update individual question performance
  updateQuestionPerformance(docId, session.results)
}

/**
 * Get quiz statistics for a document
 * @param {string} docId - Document ID
 * @returns {Object} - Statistics
 */
export function getQuizStats(docId) {
  const history = getQuizHistory(docId)
  
  if (history.length === 0) {
    return {
      totalSessions: 0,
      totalQuestions: 0,
      correctAnswers: 0,
      accuracy: 0,
      lastQuizDate: null,
      streak: 0
    }
  }
  
  let totalQuestions = 0
  let correctAnswers = 0
  
  for (const session of history) {
    totalQuestions += session.totalQuestions || 0
    correctAnswers += session.correctAnswers || 0
  }
  
  const lastSession = history[history.length - 1]
  
  // Calculate streak (consecutive days with quizzes)
  const streak = calculateStreak(history)
  
  return {
    totalSessions: history.length,
    totalQuestions,
    correctAnswers,
    accuracy: totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0,
    lastQuizDate: lastSession.completedAt,
    streak
  }
}

/**
 * Calculate the current quiz streak (consecutive days)
 * @param {Array<QuizSession>} history
 * @returns {number}
 */
function calculateStreak(history) {
  if (history.length === 0) return 0
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  // Get unique dates (as timestamps)
  const dates = [...new Set(
    history.map(session => {
      const date = new Date(session.completedAt)
      date.setHours(0, 0, 0, 0)
      return date.getTime()
    })
  )].sort((a, b) => b - a)
  
  // Check if most recent quiz was today or yesterday
  const mostRecent = dates[0]
  const dayDiff = Math.floor((today.getTime() - mostRecent) / (1000 * 60 * 60 * 24))
  
  if (dayDiff > 1) return 0
  
  // Count consecutive days
  let streak = 1
  for (let i = 1; i < dates.length; i++) {
    const diff = Math.floor((dates[i - 1] - dates[i]) / (1000 * 60 * 60 * 24))
    if (diff === 1) {
      streak++
    } else {
      break
    }
  }
  
  return streak
}

// ============ QUESTION PERFORMANCE ============

/**
 * Get all question performance data
 * @returns {Object}
 */
function getAllQuestionPerformance() {
  try {
    const data = localStorage.getItem(QUIZ_QUESTIONS_KEY)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

/**
 * Save all question performance data
 * @param {Object} data
 */
function saveAllQuestionPerformance(data) {
  try {
    localStorage.setItem(QUIZ_QUESTIONS_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('Failed to save question performance:', e)
  }
}

/**
 * Update performance for individual questions
 * Used for future spaced repetition scheduling
 * @param {string} docId - Document ID
 * @param {Array<QuestionResult>} results - Array of question results
 */
function updateQuestionPerformance(docId, results) {
  const allPerformance = getAllQuestionPerformance()
  
  if (!allPerformance[docId]) {
    allPerformance[docId] = {}
  }
  
  for (const result of results) {
    const questionKey = result.concept || result.questionId
    
    if (!allPerformance[docId][questionKey]) {
      allPerformance[docId][questionKey] = {
        concept: result.concept,
        type: result.type,
        attempts: 0,
        correct: 0,
        lastAttempt: null,
        // Spaced repetition fields (for future use)
        interval: 1, // days until next review
        easeFactor: 2.5, // SM-2 ease factor
        nextReview: null
      }
    }
    
    const perf = allPerformance[docId][questionKey]
    perf.attempts++
    if (result.correct) {
      perf.correct++
    }
    perf.lastAttempt = new Date().toISOString()
    
    // Update spaced repetition scheduling (SM-2 algorithm simplified)
    // This prepares for future spaced repetition feature
    if (result.correct) {
      perf.interval = Math.round(perf.interval * perf.easeFactor)
      perf.easeFactor = Math.max(1.3, perf.easeFactor + 0.1)
    } else {
      perf.interval = 1
      perf.easeFactor = Math.max(1.3, perf.easeFactor - 0.2)
    }
    
    const nextReview = new Date()
    nextReview.setDate(nextReview.getDate() + perf.interval)
    perf.nextReview = nextReview.toISOString()
  }
  
  saveAllQuestionPerformance(allPerformance)
}

/**
 * Get question performance for a document
 * @param {string} docId - Document ID
 * @returns {Object} - Map of concept/questionId to performance data
 */
export function getQuestionPerformance(docId) {
  const allPerformance = getAllQuestionPerformance()
  return allPerformance[docId] || {}
}

/**
 * Get concepts due for review (for future spaced repetition)
 * @param {string} docId - Document ID
 * @returns {Array} - Concepts due for review
 */
export function getDueForReview(docId) {
  const performance = getQuestionPerformance(docId)
  const now = new Date()
  
  return Object.entries(performance)
    .filter(([, perf]) => {
      if (!perf.nextReview) return false
      return new Date(perf.nextReview) <= now
    })
    .map(([concept, perf]) => ({
      concept,
      ...perf
    }))
    .sort((a, b) => new Date(a.nextReview) - new Date(b.nextReview))
}

/**
 * Get weak concepts (low accuracy)
 * @param {string} docId - Document ID
 * @param {number} threshold - Accuracy threshold (0-1)
 * @returns {Array}
 */
export function getWeakConcepts(docId, threshold = 0.5) {
  const performance = getQuestionPerformance(docId)
  
  return Object.entries(performance)
    .filter(([, perf]) => {
      if (perf.attempts < 2) return false
      const accuracy = perf.correct / perf.attempts
      return accuracy < threshold
    })
    .map(([concept, perf]) => ({
      concept,
      accuracy: Math.round((perf.correct / perf.attempts) * 100),
      attempts: perf.attempts,
      ...perf
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
}

/**
 * Clear quiz history for a document
 * @param {string} docId - Document ID
 */
export function clearQuizHistory(docId) {
  const allHistory = getAllQuizHistory()
  delete allHistory[docId]
  saveAllQuizHistory(allHistory)
  
  const allPerformance = getAllQuestionPerformance()
  delete allPerformance[docId]
  saveAllQuestionPerformance(allPerformance)
}

/**
 * Get global quiz statistics across all documents
 * @returns {Object}
 */
export function getGlobalQuizStats() {
  const allHistory = getAllQuizHistory()
  
  let totalSessions = 0
  let totalQuestions = 0
  let correctAnswers = 0
  let documentsQuizzed = 0
  
  for (const docId of Object.keys(allHistory)) {
    const history = allHistory[docId]
    if (history.length > 0) {
      documentsQuizzed++
      for (const session of history) {
        totalSessions++
        totalQuestions += session.totalQuestions || 0
        correctAnswers += session.correctAnswers || 0
      }
    }
  }
  
  return {
    totalSessions,
    totalQuestions,
    correctAnswers,
    accuracy: totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0,
    documentsQuizzed
  }
}
