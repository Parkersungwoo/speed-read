import './Header.css'

/**
 * Header bar shown during reading
 */
export default function Header({ 
  title, 
  onClose, 
  onOpenBookmarks, 
  bookmarkCount,
  onOpenQuiz 
}) {
  return (
    <header className="header">
      <button 
        className="header-back" 
        onClick={onClose}
        aria-label="Back to library"
        title="Back to library (Esc)"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
          <path d="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z"/>
        </svg>
      </button>
      <h1 className="header-title">{title}</h1>
      <div className="header-actions">
        <button 
          className="header-quiz" 
          onClick={onOpenQuiz}
          aria-label="Take a quiz"
          title="Quiz (Q)"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
            <path d="M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z"/>
          </svg>
        </button>
        <button 
          className="header-bookmarks" 
          onClick={onOpenBookmarks}
          aria-label="Open bookmarks"
          title="Bookmarks (B)"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
            <path d="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5A2,2 0 0,0 17,3Z"/>
          </svg>
          {bookmarkCount > 0 && (
            <span className="header-bookmarks-count">{bookmarkCount}</span>
          )}
        </button>
      </div>
    </header>
  )
}
