import './Controls.css'

/**
 * Playback controls for the speed reader
 */
export default function Controls({
  isPlaying,
  onPlayPause,
  wpm,
  onWpmChange,
  onRewind,
  onForward,
  currentWord,
  totalWords,
  onSeek
}) {
  const progress = totalWords > 0 ? (currentWord / totalWords) * 100 : 0
  
  return (
    <div className="controls">
      <div className="progress-section">
        <div className="progress-bar-container">
          <input
            type="range"
            className="progress-bar"
            min="0"
            max={totalWords - 1}
            value={currentWord}
            onChange={(e) => onSeek(parseInt(e.target.value, 10))}
            aria-label="Reading progress"
          />
          <div 
            className="progress-bar-fill" 
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="progress-text">
          {currentWord + 1} / {totalWords} words
        </div>
      </div>
      
      <div className="playback-controls">
        <button 
          className="control-btn rewind-btn" 
          onClick={onRewind}
          aria-label="Go back 10 words"
          title="Go back 10 words (←)"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
            <path d="M12.5 3C17.15 3 21.08 6.03 22.47 10.22L20.1 11C19.05 7.81 16.04 5.5 12.5 5.5C10.54 5.5 8.77 6.22 7.38 7.38L10 10H3V3L5.6 5.6C7.45 4 9.85 3 12.5 3M10 12V22H8V14H6V12H10M18 14V20C18 21.11 17.11 22 16 22H14C12.9 22 12 21.1 12 20V14C12 12.9 12.9 12 14 12H16C17.11 12 18 12.9 18 14M14 14V20H16V14H14Z"/>
          </svg>
        </button>
        
        <button 
          className="control-btn play-btn" 
          onClick={onPlayPause}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
              <path d="M14,19H18V5H14M6,19H10V5H6V19Z"/>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
              <path d="M8,5.14V19.14L19,12.14L8,5.14Z"/>
            </svg>
          )}
        </button>
        
        <button 
          className="control-btn forward-btn" 
          onClick={onForward}
          aria-label="Go forward 10 words"
          title="Go forward 10 words (→)"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
            <path d="M11.5 3C6.85 3 2.92 6.03 1.53 10.22L3.9 11C4.95 7.81 7.96 5.5 11.5 5.5C13.46 5.5 15.23 6.22 16.62 7.38L14 10H21V3L18.4 5.6C16.55 4 14.15 3 11.5 3M10 12V22H8V14H6V12H10M18 14V20C18 21.11 17.11 22 16 22H14C12.9 22 12 21.1 12 20V14C12 12.9 12.9 12 14 12H16C17.11 12 18 12.9 18 14M14 14V20H16V14H14Z"/>
          </svg>
        </button>
      </div>
      
      <div className="speed-controls">
        <label className="speed-label">
          <span className="speed-value">{wpm}</span>
          <span className="speed-unit">wpm</span>
        </label>
        <input
          type="range"
          className="speed-slider"
          min="100"
          max="1000"
          step="25"
          value={wpm}
          onChange={(e) => onWpmChange(parseInt(e.target.value, 10))}
          aria-label="Words per minute"
        />
        <div className="speed-range">
          <span>100</span>
          <span>1000</span>
        </div>
      </div>
    </div>
  )
}
