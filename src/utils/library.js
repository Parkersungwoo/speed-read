import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

// Set up the worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

/**
 * Fetch the list of available books from the manifest
 * @returns {Promise<Array<{filename: string, title: string}>>}
 */
export async function fetchBookManifest() {
  try {
    const response = await fetch('/books/manifest.json')
    if (!response.ok) {
      throw new Error('Failed to fetch manifest')
    }
    const data = await response.json()
    return data.books || []
  } catch (err) {
    console.error('Failed to load book manifest:', err)
    return []
  }
}

/**
 * Load a PDF from the books folder
 * @param {string} filename - The PDF filename
 * @returns {Promise<{text: string, words: string[], title: string}>}
 */
export async function loadBookFromLibrary(filename) {
  // Encode the filename to handle special characters (brackets, commas, etc.)
  const url = `/books/${encodeURIComponent(filename)}`
  const response = await fetch(url)
  
  if (!response.ok) {
    throw new Error(`Failed to load book: ${filename}`)
  }
  
  const arrayBuffer = await response.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  
  let fullText = ''
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const textContent = await page.getTextContent()
    const pageText = textContent.items
      .map(item => item.str)
      .join(' ')
    fullText += pageText + ' '
  }
  
  // Clean up the text and split into words
  const cleanedText = fullText
    .replace(/\s+/g, ' ')
    .trim()
  
  const words = cleanedText
    .split(/\s+/)
    .filter(word => word.length > 0)
  
  // Use filename as title (remove .pdf extension)
  const title = filename.replace(/\.pdf$/i, '')
  
  return {
    text: cleanedText,
    words,
    title
  }
}
