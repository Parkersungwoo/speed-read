const STORAGE_KEY = 'speed-read-progress'

/**
 * Generate a unique ID for a document based on its name and word count
 * @param {string} title - Document title
 * @param {number} wordCount - Total word count
 * @returns {string}
 */
export function generateDocId(title, wordCount) {
  return `${title}-${wordCount}`
}

/**
 * Get all saved reading progress
 * @returns {Object}
 */
export function getAllProgress() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

/**
 * Get reading progress for a specific document
 * @param {string} docId - Document ID
 * @returns {{wordIndex: number, wpm: number, lastRead: string} | null}
 */
export function getProgress(docId) {
  const allProgress = getAllProgress()
  return allProgress[docId] || null
}

/**
 * Save reading progress for a document
 * @param {string} docId - Document ID
 * @param {number} wordIndex - Current word index
 * @param {number} wpm - Current WPM setting
 * @param {string} title - Document title
 * @param {number} totalWords - Total word count
 * @param {string} [libraryFilename] - Optional filename for library books
 */
export function saveProgress(docId, wordIndex, wpm, title, totalWords, libraryFilename = null) {
  const allProgress = getAllProgress()
  
  // Preserve existing libraryFilename if not provided
  const existingProgress = allProgress[docId]
  const filename = libraryFilename || (existingProgress?.libraryFilename) || null
  
  allProgress[docId] = {
    wordIndex,
    wpm,
    title,
    totalWords,
    lastRead: new Date().toISOString(),
    ...(filename && { libraryFilename: filename })
  }
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allProgress))
  } catch (e) {
    console.error('Failed to save progress:', e)
  }
}

/**
 * Delete progress for a specific document
 * @param {string} docId - Document ID
 */
export function deleteProgress(docId) {
  const allProgress = getAllProgress()
  delete allProgress[docId]
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allProgress))
  } catch (e) {
    console.error('Failed to delete progress:', e)
  }
}

/**
 * Get list of recently read documents
 * @returns {Array<{docId: string, title: string, wordIndex: number, totalWords: number, lastRead: string}>}
 */
export function getRecentDocuments() {
  const allProgress = getAllProgress()
  
  return Object.entries(allProgress)
    .map(([docId, data]) => ({
      docId,
      ...data
    }))
    .sort((a, b) => new Date(b.lastRead) - new Date(a.lastRead))
}

// ============ BOOKMARKS ============

const BOOKMARKS_KEY = 'speed-read-bookmarks'

/**
 * Get all bookmarks
 * @returns {Object}
 */
function getAllBookmarks() {
  try {
    const data = localStorage.getItem(BOOKMARKS_KEY)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

/**
 * Save all bookmarks
 * @param {Object} bookmarks
 */
function saveAllBookmarks(bookmarks) {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks))
  } catch (e) {
    console.error('Failed to save bookmarks:', e)
  }
}

/**
 * Get bookmarks for a specific document
 * @param {string} docId - Document ID
 * @returns {Array<{id: string, name: string, wordIndex: number, createdAt: string, contextWords: string}>}
 */
export function getBookmarks(docId) {
  const allBookmarks = getAllBookmarks()
  return allBookmarks[docId] || []
}

/**
 * Add a bookmark for a document
 * @param {string} docId - Document ID
 * @param {number} wordIndex - Word position to bookmark
 * @param {string} name - Bookmark name
 * @param {string} contextWords - A few words around the bookmark for context
 * @returns {string} - The new bookmark ID
 */
export function addBookmark(docId, wordIndex, name, contextWords) {
  const allBookmarks = getAllBookmarks()
  
  if (!allBookmarks[docId]) {
    allBookmarks[docId] = []
  }
  
  const id = `bm-${Date.now()}`
  
  allBookmarks[docId].push({
    id,
    name,
    wordIndex,
    contextWords,
    createdAt: new Date().toISOString()
  })
  
  // Sort by word index
  allBookmarks[docId].sort((a, b) => a.wordIndex - b.wordIndex)
  
  saveAllBookmarks(allBookmarks)
  return id
}

/**
 * Delete a bookmark
 * @param {string} docId - Document ID
 * @param {string} bookmarkId - Bookmark ID to delete
 */
export function deleteBookmark(docId, bookmarkId) {
  const allBookmarks = getAllBookmarks()
  
  if (allBookmarks[docId]) {
    allBookmarks[docId] = allBookmarks[docId].filter(b => b.id !== bookmarkId)
    saveAllBookmarks(allBookmarks)
  }
}

/**
 * Rename a bookmark
 * @param {string} docId - Document ID
 * @param {string} bookmarkId - Bookmark ID
 * @param {string} newName - New name for the bookmark
 */
export function renameBookmark(docId, bookmarkId, newName) {
  const allBookmarks = getAllBookmarks()
  
  if (allBookmarks[docId]) {
    const bookmark = allBookmarks[docId].find(b => b.id === bookmarkId)
    if (bookmark) {
      bookmark.name = newName
      saveAllBookmarks(allBookmarks)
    }
  }
}
