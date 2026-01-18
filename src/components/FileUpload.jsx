import { useRef, useState, useEffect } from 'react'
import { getRecentDocuments, deleteProgress } from '../utils/storage'
import { fetchBookManifest } from '../utils/library'
import './FileUpload.css'

/**
 * File upload screen with recent documents list and library
 */
export default function FileUpload({ onFileSelect, onSelectLibraryBook, isLoading }) {
  const fileInputRef = useRef(null)
  const [recentDocs, setRecentDocs] = useState(() => getRecentDocuments())
  const [dragActive, setDragActive] = useState(false)
  const [libraryBooks, setLibraryBooks] = useState([])
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(true)
  
  // Load library books on mount
  useEffect(() => {
    async function loadLibrary() {
      setIsLoadingLibrary(true)
      const books = await fetchBookManifest()
      setLibraryBooks(books)
      setIsLoadingLibrary(false)
    }
    loadLibrary()
  }, [])
  
  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }
  
  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type === 'application/pdf') {
        onFileSelect(file)
      }
    }
  }
  
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0])
    }
  }
  
  const handleDeleteRecent = (e, docId) => {
    e.stopPropagation()
    deleteProgress(docId)
    setRecentDocs(getRecentDocuments())
  }
  
  const formatDate = (isoString) => {
    const date = new Date(isoString)
    return date.toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    })
  }
  
  const formatProgress = (current, total) => {
    const percent = Math.round((current / total) * 100)
    return `${percent}%`
  }
  
  return (
    <div className="file-upload">
      <div className="upload-header">
        <h1 className="app-title">Speed Read</h1>
        <p className="app-subtitle">Read faster with RSVP technology</p>
      </div>
      
      <div
        className={`upload-zone ${dragActive ? 'drag-active' : ''} ${isLoading ? 'loading' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="file-input"
          disabled={isLoading}
        />
        
        {isLoading ? (
          <>
            <div className="upload-spinner"></div>
            <p className="upload-text">Processing PDF...</p>
          </>
        ) : (
          <>
            <div className="upload-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" width="48" height="48">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20M12,19L8,15H10.5V12H13.5V15H16L12,19Z"/>
              </svg>
            </div>
            <p className="upload-text">
              Drop a PDF here or <span className="upload-link">browse</span>
            </p>
            <p className="upload-hint">Supports PDF files</p>
          </>
        )}
      </div>
      
      {recentDocs.length > 0 && (
        <div className="recent-section">
          <h2 className="recent-title">Continue Reading</h2>
          <ul className="recent-list">
            {recentDocs.map((doc) => (
              <li key={doc.docId} className="recent-item">
                <button
                  className="recent-btn"
                  onClick={() => onFileSelect(null, doc)}
                  disabled={isLoading}
                >
                  <div className="recent-info">
                    <span className="recent-name">{doc.title}</span>
                    <span className="recent-meta">
                      {formatProgress(doc.wordIndex, doc.totalWords)} complete · {formatDate(doc.lastRead)}
                    </span>
                  </div>
                  <div className="recent-progress-bar">
                    <div 
                      className="recent-progress-fill"
                      style={{ width: `${(doc.wordIndex / doc.totalWords) * 100}%` }}
                    />
                  </div>
                </button>
                <button
                  className="recent-delete"
                  onClick={(e) => handleDeleteRecent(e, doc.docId)}
                  aria-label="Remove from history"
                  title="Remove from history"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                    <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {/* Library section */}
      <div className="library-section">
        <h2 className="library-title">Library</h2>
        {isLoadingLibrary ? (
          <div className="library-loading">
            <div className="upload-spinner small"></div>
            <span>Loading library...</span>
          </div>
        ) : libraryBooks.length === 0 ? (
          <div className="library-empty">
            <p>No books in library</p>
            <p className="library-empty-hint">
              Add PDFs to <code>public/books/</code> and update <code>manifest.json</code>
            </p>
          </div>
        ) : (
          <ul className="library-list">
            {libraryBooks.map((book) => (
              <li key={book.filename} className="library-item">
                <button
                  className="library-btn"
                  onClick={() => onSelectLibraryBook(book.filename)}
                  disabled={isLoading}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24" className="library-icon">
                    <path d="M19,2L14,6.5V17.5L19,13V2M6.5,5C4.55,5 2.45,5.4 1,6.5V21.16C1,21.41 1.25,21.66 1.5,21.66C1.6,21.66 1.65,21.59 1.75,21.59C3.1,20.94 5.05,20.5 6.5,20.5C8.45,20.5 10.55,20.9 12,22C13.35,21.15 15.8,20.5 17.5,20.5C19.15,20.5 20.85,20.81 22.25,21.56C22.35,21.61 22.4,21.59 22.5,21.59C22.75,21.59 23,21.34 23,21.09V6.5C22.4,6.05 21.75,5.75 21,5.5V19C19.9,18.65 18.7,18.5 17.5,18.5C15.8,18.5 13.35,19.15 12,20V6.5C10.55,5.4 8.45,5 6.5,5Z"/>
                  </svg>
                  <div className="library-info">
                    <span className="library-name">{book.title}</span>
                    {book.author && <span className="library-author">{book.author}</span>}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
