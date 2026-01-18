/**
 * Calculate the Optimal Recognition Point (ORP) for a word.
 * The ORP is the letter position where the eye should focus for fastest recognition.
 * 
 * Research suggests the ORP is typically:
 * - 1 letter words: position 0
 * - 2-5 letter words: position 1
 * - 6-9 letter words: position 2
 * - 10-13 letter words: position 3
 * - 14+ letter words: position 4
 * 
 * This is roughly at 25-35% of the word length.
 * 
 * @param {string} word - The word to calculate ORP for
 * @returns {number} - The index of the ORP letter (0-based)
 */
export function calculateORP(word) {
  const len = word.length
  
  if (len <= 1) return 0
  if (len <= 5) return 1
  if (len <= 9) return 2
  if (len <= 13) return 3
  return 4
}

/**
 * Split a word into three parts: before ORP, ORP letter, after ORP
 * @param {string} word - The word to split
 * @returns {{before: string, orp: string, after: string}}
 */
export function splitWordByORP(word) {
  const orpIndex = calculateORP(word)
  
  return {
    before: word.slice(0, orpIndex),
    orp: word[orpIndex] || '',
    after: word.slice(orpIndex + 1)
  }
}
