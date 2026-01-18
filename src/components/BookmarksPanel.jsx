import { useState } from 'react'
import { getBookmarks, addBookmark, deleteBookmark } from '../utils/storage'
import './BookmarksPanel.css'

/**
 * Slide-out panel for managing bookmarks
 */
export default function BookmarksPanel({ 
  isOpen, 
  onClose, 
  docId, 
  currentWordIndex,
  words,
  onJumpTo 
}) {
  const [bookmarks, setBookmarks] = useState(() => getBookmarks(docId))
  const [isAdding, setIsAdding] = useState(false)
  const [newName, setNewName] = useState('')
  
  const refreshBookmarks = () => {
    setBookmarks(getBookmarks(docId))
  }
  
  const getContextWords = (index, count = 5) => {
    const start = Math.max(0, index)
    const end = Math.min(words.length, index + count)
    return words.slice(start, end).join(' ') + '...'
  }
  
  const handleAddBookmark = () => {
    if (!newName.trim()) return
    
    const contextWords = getContextWords(currentWordIndex)
    addBookmark(docId, currentWordIndex, newName.trim(), contextWords)
    refreshBookmarks()
    setNewName('')
    setIsAdding(false)
  }
  
  const handleDelete = (bookmarkId) => {
    deleteBookmark(docId, bookmarkId)
    refreshBookmarks()
  }
  
  const handleJumpTo = (wordIndex) => {
    onJumpTo(wordIndex)
    onClose()
  }
  
  const formatProgress = (index) => {
    const percent = Math.round((index / words.length) * 100)
    return `${percent}%`
  }
  
  if (!isOpen) return null
  
  return (
    <>
      <div className="bookmarks-overlay" onClick={onClose} />
      <div className="bookmarks-panel">
        <div className="bookmarks-header">
          <h2 className="bookmarks-title">Bookmarks</h2>
          <button 
            className="bookmarks-close" 
            onClick={onClose}
            aria-label="Close bookmarks"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
              <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
            </svg>
          </button>
        </div>
        
        <div className="bookmarks-content">
          {/* Add bookmark section */}
          <div className="bookmark-add-section">
            {isAdding ? (
              <div className="bookmark-add-form">
                <input
                  type="text"
                  className="bookmark-input"
                  placeholder="Bookmark name..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddBookmark()
                    if (e.key === 'Escape') setIsAdding(false)
                  }}
                  autoFocus
                />
                <div className="bookmark-add-actions">
                  <button 
                    className="bookmark-btn bookmark-btn-cancel"
                    onClick={() => setIsAdding(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="bookmark-btn bookmark-btn-save"
                    onClick={handleAddBookmark}
                    disabled={!newName.trim()}
                  >
                    Save
                  </button>
                </div>
                <p className="bookmark-add-hint">
                  at word {currentWordIndex + 1} ({formatProgress(currentWordIndex)})
                </p>
              </div>
            ) : (
              <button 
                className="bookmark-add-btn"
                onClick={() => setIsAdding(true)}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                  <path d="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5A2,2 0 0,0 17,3M12,15.5L7,18V5H17V18L12,15.5Z"/>
                </svg>
                Bookmark current position
              </button>
            )}
          </div>
          
          {/* Bookmarks list */}
          {bookmarks.length === 0 ? (
            <div className="bookmarks-empty">
              <p>No bookmarks yet</p>
              <p className="bookmarks-empty-hint">
                Add bookmarks to save your favorite passages
              </p>
            </div>
          ) : (
            <ul className="bookmarks-list">
              {bookmarks.map((bookmark) => (
                <li key={bookmark.id} className="bookmark-item">
                  <button 
                    className="bookmark-jump"
                    onClick={() => handleJumpTo(bookmark.wordIndex)}
                  >
                    <div className="bookmark-info">
                      <span className="bookmark-name">{bookmark.name}</span>
                      <span className="bookmark-context">{bookmark.contextWords}</span>
                      <span className="bookmark-position">
                        Word {bookmark.wordIndex + 1} · {formatProgress(bookmark.wordIndex)}
                      </span>
                    </div>
                  </button>
                  <button
                    className="bookmark-delete"
                    onClick={() => handleDelete(bookmark.id)}
                    aria-label="Delete bookmark"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                      <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/>
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
