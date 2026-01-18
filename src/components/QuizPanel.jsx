import { useState, useCallback } from 'react'
import QuizSetup from './QuizSetup'
import QuizQuestion from './QuizQuestion'
import QuizResults from './QuizResults'
import { generateQuiz } from '../utils/quizGenerator'
import { saveQuizSession } from '../utils/quizStorage'
import './QuizPanel.css'

/**
 * Quiz states
 */
const QUIZ_STATE = {
  SETUP: 'setup',
  LOADING: 'loading',
  ACTIVE: 'active',
  RESULTS: 'results',
  ERROR: 'error'
}

/**
 * Main quiz panel - orchestrates the quiz flow
 */
export default function QuizPanel({ 
  isOpen, 
  onClose, 
  docId,
  words,
  currentWordIndex
}) {
  const [quizState, setQuizState] = useState(QUIZ_STATE.SETUP)
  const [questions, setQuestions] = useState([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [results, setResults] = useState([])
  const [error, setError] = useState(null)
  
  // Handle starting a quiz
  const handleStartQuiz = useCallback(async (questionCount) => {
    setQuizState(QUIZ_STATE.LOADING)
    setError(null)
    
    try {
      const generatedQuestions = await generateQuiz(words, currentWordIndex, questionCount)
      
      if (generatedQuestions.length === 0) {
        throw new Error('Could not generate questions from the content read so far.')
      }
      
      setQuestions(generatedQuestions)
      setCurrentQuestionIndex(0)
      setResults([])
      setQuizState(QUIZ_STATE.ACTIVE)
    } catch (err) {
      console.error('Failed to generate quiz:', err)
      setError(err.message || 'Failed to generate quiz questions')
      setQuizState(QUIZ_STATE.ERROR)
    }
  }, [words, currentWordIndex])
  
  // Handle answering a question
  const handleAnswer = useCallback((result) => {
    const newResults = [...results, result]
    setResults(newResults)
    
    if (currentQuestionIndex < questions.length - 1) {
      // Move to next question
      setCurrentQuestionIndex(prev => prev + 1)
    } else {
      // Quiz complete - save session and show results
      const correctCount = newResults.filter(r => r.correct).length
      
      saveQuizSession(docId, {
        id: `session-${Date.now()}`,
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        wordsQuizzed: currentWordIndex + 1,
        results: newResults
      })
      
      setQuizState(QUIZ_STATE.RESULTS)
    }
  }, [results, currentQuestionIndex, questions, docId, currentWordIndex])
  
  // Handle retrying quiz
  const handleRetry = useCallback(() => {
    setQuizState(QUIZ_STATE.SETUP)
    setQuestions([])
    setCurrentQuestionIndex(0)
    setResults([])
  }, [])
  
  // Handle closing panel
  const handleClose = useCallback(() => {
    setQuizState(QUIZ_STATE.SETUP)
    setQuestions([])
    setCurrentQuestionIndex(0)
    setResults([])
    setError(null)
    onClose()
  }, [onClose])
  
  // Handle going back to setup from error
  const handleBackToSetup = useCallback(() => {
    setQuizState(QUIZ_STATE.SETUP)
    setError(null)
  }, [])
  
  if (!isOpen) return null
  
  return (
    <>
      <div className="quiz-overlay" onClick={handleClose} />
      <div className="quiz-panel">
        <div className="quiz-panel-header">
          <h2 className="quiz-panel-title">
            {quizState === QUIZ_STATE.SETUP && 'Quiz'}
            {quizState === QUIZ_STATE.LOADING && 'Generating Quiz...'}
            {quizState === QUIZ_STATE.ACTIVE && 'Quiz in Progress'}
            {quizState === QUIZ_STATE.RESULTS && 'Results'}
            {quizState === QUIZ_STATE.ERROR && 'Error'}
          </h2>
          <button 
            className="quiz-panel-close" 
            onClick={handleClose}
            aria-label="Close quiz"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
              <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
            </svg>
          </button>
        </div>
        
        <div className="quiz-panel-content">
          {quizState === QUIZ_STATE.SETUP && (
            <QuizSetup
              docId={docId}
              wordsRead={currentWordIndex + 1}
              onStart={handleStartQuiz}
              onCancel={handleClose}
            />
          )}
          
          {quizState === QUIZ_STATE.LOADING && (
            <div className="quiz-loading">
              <div className="quiz-loading-spinner"></div>
              <p className="quiz-loading-text">
                Generating questions based on what you've read...
              </p>
            </div>
          )}
          
          {quizState === QUIZ_STATE.ACTIVE && questions[currentQuestionIndex] && (
            <QuizQuestion
              question={questions[currentQuestionIndex]}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={questions.length}
              onAnswer={handleAnswer}
            />
          )}
          
          {quizState === QUIZ_STATE.RESULTS && (
            <QuizResults
              results={results}
              totalQuestions={questions.length}
              onClose={handleClose}
              onRetry={handleRetry}
            />
          )}
          
          {quizState === QUIZ_STATE.ERROR && (
            <div className="quiz-error">
              <svg viewBox="0 0 24 24" fill="currentColor" width="48" height="48">
                <path d="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z"/>
              </svg>
              <h3 className="quiz-error-title">Unable to Generate Quiz</h3>
              <p className="quiz-error-message">{error}</p>
              <button 
                className="quiz-btn quiz-btn-primary"
                onClick={handleBackToSetup}
              >
                Go Back
              </button>
            </div>
          )}
        </div>
        
        {quizState === QUIZ_STATE.ACTIVE && (
          <div className="quiz-panel-footer">
            <div className="quiz-progress-bar">
              <div 
                className="quiz-progress-fill"
                style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
              />
            </div>
            <span className="quiz-progress-text">
              {currentQuestionIndex} of {questions.length} answered
            </span>
          </div>
        )}
      </div>
    </>
  )
}
