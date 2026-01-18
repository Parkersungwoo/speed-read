import { useState, useEffect, useCallback, useRef } from 'react'
import FileUpload from './components/FileUpload'
import Header from './components/Header'
import WordDisplay from './components/WordDisplay'
import Controls from './components/Controls'
import BookmarksPanel from './components/BookmarksPanel'
import QuizPanel from './components/QuizPanel'
import { extractTextFromPDF } from './utils/pdfParser'
import { loadBookFromLibrary } from './utils/library'
import { generateDocId, getProgress, saveProgress, getBookmarks } from './utils/storage'
import './App.css'

const DEFAULT_WPM = 300
const SKIP_WORDS = 10

export default function App() {
  // Document state
  const [document, setDocument] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  
  // Reader state
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [wpm, setWpm] = useState(DEFAULT_WPM)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBookmarksPanelOpen, setIsBookmarksPanelOpen] = useState(false)
  const [bookmarkCount, setBookmarkCount] = useState(0)
  const [isQuizPanelOpen, setIsQuizPanelOpen] = useState(false)
  
  // Refs for interval management
  const intervalRef = useRef(null)
  const documentRef = useRef(null)
  
  // Keep document ref updated
  useEffect(() => {
    documentRef.current = document
  }, [document])
  
  // Handle file selection (uploaded file or saved document from "Continue Reading")
  const handleFileSelect = async (file, savedDoc = null) => {
    setError(null)
    setIsLoading(true)
    
    try {
      // If user clicked on a saved document from "Continue Reading"
      if (savedDoc) {
        // Check if it's a library book (has libraryFilename)
        if (savedDoc.libraryFilename) {
          // Load from library
          await handleSelectLibraryBook(savedDoc.libraryFilename)
          return
        } else {
          // It's an uploaded file - they need to re-upload
          setError('Please re-upload the PDF file to continue reading.')
          setIsLoading(false)
          return
        }
      }
      
      const { words, title } = await extractTextFromPDF(file)
      
      if (words.length === 0) {
        throw new Error('No text found in PDF')
      }
      
      const docId = generateDocId(title, words.length)
      const savedProgress = getProgress(docId)
      
      setDocument({
        id: docId,
        title,
        words,
        file
      })
      
      // Restore saved progress if available
      if (savedProgress) {
        setCurrentWordIndex(Math.min(savedProgress.wordIndex, words.length - 1))
        setWpm(savedProgress.wpm)
      } else {
        setCurrentWordIndex(0)
        setWpm(DEFAULT_WPM)
      }
      
      // Load bookmark count
      setBookmarkCount(getBookmarks(docId).length)
      setIsBookmarksPanelOpen(false)
      setIsPlaying(false)
    } catch (err) {
      console.error('Failed to load PDF:', err)
      setError(err.message || 'Failed to load PDF')
    } finally {
      setIsLoading(false)
    }
  }
  
  // Close document and return to upload screen
  const handleClose = useCallback(() => {
    setIsPlaying(false)
    
    // Save progress before closing
    if (document) {
      saveProgress(
        document.id,
        currentWordIndex,
        wpm,
        document.title,
        document.words.length,
        document.libraryFilename || null
      )
    }
    
    setDocument(null)
    setCurrentWordIndex(0)
  }, [document, currentWordIndex, wpm])
  
  // Play/pause toggle
  const handlePlayPause = useCallback(() => {
    setIsPlaying(prev => !prev)
  }, [])
  
  // WPM change
  const handleWpmChange = useCallback((newWpm) => {
    setWpm(newWpm)
  }, [])
  
  // Rewind 10 words
  const handleRewind = useCallback(() => {
    setCurrentWordIndex(prev => Math.max(0, prev - SKIP_WORDS))
  }, [])
  
  // Forward 10 words
  const handleForward = useCallback(() => {
    if (!document) return
    setCurrentWordIndex(prev => Math.min(document.words.length - 1, prev + SKIP_WORDS))
  }, [document])
  
  // Seek to specific word
  const handleSeek = useCallback((index) => {
    setCurrentWordIndex(index)
  }, [])
  
  // Open/close bookmarks panel
  const handleOpenBookmarks = useCallback(() => {
    setIsPlaying(false) // Pause when opening bookmarks
    setIsBookmarksPanelOpen(true)
  }, [])
  
  const handleCloseBookmarks = useCallback(() => {
    setIsBookmarksPanelOpen(false)
    // Refresh bookmark count when closing
    if (document) {
      setBookmarkCount(getBookmarks(document.id).length)
    }
  }, [document])
  
  // Open/close quiz panel
  const handleOpenQuiz = useCallback(() => {
    setIsPlaying(false) // Pause when opening quiz
    setIsQuizPanelOpen(true)
  }, [])
  
  const handleCloseQuiz = useCallback(() => {
    setIsQuizPanelOpen(false)
  }, [])
  
  // Jump to bookmark position
  const handleJumpToBookmark = useCallback((wordIndex) => {
    setCurrentWordIndex(wordIndex)
  }, [])
  
  // Handle library book selection
  const handleSelectLibraryBook = async (filename) => {
    setError(null)
    setIsLoading(true)
    
    try {
      const { words, title } = await loadBookFromLibrary(filename)
      
      if (words.length === 0) {
        throw new Error('No text found in PDF')
      }
      
      const docId = generateDocId(title, words.length)
      const savedProgress = getProgress(docId)
      
      setDocument({
        id: docId,
        title,
        words,
        libraryFilename: filename // Store filename for library books
      })
      
      // Restore saved progress if available
      if (savedProgress) {
        setCurrentWordIndex(Math.min(savedProgress.wordIndex, words.length - 1))
        setWpm(savedProgress.wpm)
      } else {
        setCurrentWordIndex(0)
        setWpm(DEFAULT_WPM)
      }
      
      // Save progress immediately to store the libraryFilename
      saveProgress(docId, savedProgress?.wordIndex || 0, savedProgress?.wpm || DEFAULT_WPM, title, words.length, filename)
      
      // Load bookmark count
      setBookmarkCount(getBookmarks(docId).length)
      setIsBookmarksPanelOpen(false)
      setIsPlaying(false)
    } catch (err) {
      console.error('Failed to load book:', err)
      setError(err.message || 'Failed to load book')
    } finally {
      setIsLoading(false)
    }
  }
  
  // Word advancement interval
  useEffect(() => {
    if (isPlaying && document) {
      const interval = 60000 / wpm // ms per word
      
      intervalRef.current = setInterval(() => {
        setCurrentWordIndex(prev => {
          const doc = documentRef.current
          if (!doc) return prev
          
          if (prev >= doc.words.length - 1) {
            setIsPlaying(false)
            return prev
          }
          return prev + 1
        })
      }, interval)
      
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
      }
    }
  }, [isPlaying, wpm, document])
  
  // Auto-save progress periodically
  useEffect(() => {
    if (!document) return
    
    const saveInterval = setInterval(() => {
      saveProgress(
        document.id,
        currentWordIndex,
        wpm,
        document.title,
        document.words.length,
        document.libraryFilename || null
      )
    }, 5000) // Save every 5 seconds
    
    return () => clearInterval(saveInterval)
  }, [document, currentWordIndex, wpm])
  
  // Save on unmount
  useEffect(() => {
    return () => {
      if (documentRef.current) {
        saveProgress(
          documentRef.current.id,
          currentWordIndex,
          wpm,
          documentRef.current.title,
          documentRef.current.words.length,
          documentRef.current.libraryFilename || null
        )
      }
    }
  }, [currentWordIndex, wpm])
  
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!document) return
      
      // Ignore if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      
      switch (e.code) {
        case 'Space':
          e.preventDefault()
          handlePlayPause()
          break
        case 'ArrowLeft':
          e.preventDefault()
          handleRewind()
          break
        case 'ArrowRight':
          e.preventDefault()
          handleForward()
          break
        case 'ArrowUp':
          e.preventDefault()
          setWpm(prev => Math.min(1000, prev + 25))
          break
        case 'ArrowDown':
          e.preventDefault()
          setWpm(prev => Math.max(100, prev - 25))
          break
        case 'Escape':
          if (isBookmarksPanelOpen) {
            handleCloseBookmarks()
          } else {
            handleClose()
          }
          break
        case 'KeyB':
          e.preventDefault()
          if (isBookmarksPanelOpen) {
            handleCloseBookmarks()
          } else {
            handleOpenBookmarks()
          }
          break
        case 'KeyQ':
          e.preventDefault()
          if (isQuizPanelOpen) {
            handleCloseQuiz()
          } else {
            handleOpenQuiz()
          }
          break
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [document, handlePlayPause, handleRewind, handleForward, handleClose, isBookmarksPanelOpen, handleCloseBookmarks, handleOpenBookmarks, isQuizPanelOpen, handleCloseQuiz, handleOpenQuiz])
  
  // Show upload screen if no document
  if (!document) {
    return (
      <div className="app">
        <FileUpload 
          onFileSelect={handleFileSelect}
          onSelectLibraryBook={handleSelectLibraryBook}
          isLoading={isLoading}
        />
        {error && (
          <div className="error-toast">
            {error}
            <button onClick={() => setError(null)} className="error-close">×</button>
          </div>
        )}
      </div>
    )
  }
  
  // Reader view
  const currentWord = document.words[currentWordIndex] || ''
  
  return (
    <div className="app reader-mode">
      <Header 
        title={document.title} 
        onClose={handleClose}
        onOpenBookmarks={handleOpenBookmarks}
        bookmarkCount={bookmarkCount}
        onOpenQuiz={handleOpenQuiz}
      />
      
      <main className="reader-main">
        <WordDisplay word={currentWord} wpm={wpm} />
      </main>
      
      <Controls
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        wpm={wpm}
        onWpmChange={handleWpmChange}
        onRewind={handleRewind}
        onForward={handleForward}
        currentWord={currentWordIndex}
        totalWords={document.words.length}
        onSeek={handleSeek}
      />
      
      <BookmarksPanel
        isOpen={isBookmarksPanelOpen}
        onClose={handleCloseBookmarks}
        docId={document.id}
        currentWordIndex={currentWordIndex}
        words={document.words}
        onJumpTo={handleJumpToBookmark}
      />
      
      <QuizPanel
        isOpen={isQuizPanelOpen}
        onClose={handleCloseQuiz}
        docId={document.id}
        words={document.words}
        currentWordIndex={currentWordIndex}
      />
    </div>
  )
}
