import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

// Set up the worker using local bundled version
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

/**
 * Extract text content from a PDF file
 * @param {File} file - The PDF file to parse
 * @returns {Promise<{text: string, words: string[], title: string}>}
 */
export async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer()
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
  const title = file.name.replace(/\.pdf$/i, '')
  
  return {
    text: cleanedText,
    words,
    title
  }
}
