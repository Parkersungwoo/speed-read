import { splitWordByORP } from '../utils/orp'
import './WordDisplay.css'

/**
 * Displays a single word with the ORP letter highlighted in red
 * Includes guide lines for visual focus
 */
export default function WordDisplay({ word, wpm }) {
  const { before, orp, after } = splitWordByORP(word || '')
  
  return (
    <div className="word-display">
      <div className="guide-line guide-line-top">
        <div className="guide-line-left"></div>
        <div className="guide-marker"></div>
        <div className="guide-line-right"></div>
      </div>
      
      <div className="word-container">
        <span className="word-before">{before}</span>
        <span className="word-orp">{orp}</span>
        <span className="word-after">{after}</span>
      </div>
      
      <div className="guide-line guide-line-bottom">
        <div className="guide-line-left"></div>
        <div className="guide-marker"></div>
        <div className="guide-line-right"></div>
      </div>
      
      <div className="wpm-display">{wpm} wpm</div>
    </div>
  )
}
