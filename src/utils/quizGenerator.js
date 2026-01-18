/**
 * Quiz Generator
 * 
 * Generates quiz questions from text content using local heuristics.
 * Designed with clean abstraction to allow swapping in LLM-based generation later.
 */

// Question types for effortful retrieval
export const QUESTION_TYPES = {
  FREE_RECALL: 'free_recall',
  APPLICATION: 'application',
  COMPARISON: 'comparison',
  COUNTER_EXAMPLE: 'counter_example',
  FILL_IN_BLANK: 'fill_in_blank'
}

// Difficulty levels
export const DIFFICULTY = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard'
}

/**
 * Abstract interface for quiz generation.
 * Implement this interface to swap between local/LLM generators.
 */
class QuizGeneratorInterface {
  /**
   * Generate quiz questions from text
   * @param {string} text - The text content to generate questions from
   * @param {number} count - Number of questions to generate
   * @param {Object} options - Generation options
   * @returns {Promise<Array<Question>>}
   */
  async generate(text, count, options = {}) {
    throw new Error('Not implemented')
  }
}

/**
 * Local heuristics-based quiz generator
 */
class LocalQuizGenerator extends QuizGeneratorInterface {
  constructor() {
    super()
    // Common words to filter out when identifying key terms
    this.stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
      'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
      'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought',
      'used', 'it', 'its', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
      'she', 'we', 'they', 'what', 'which', 'who', 'whom', 'whose', 'where',
      'when', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
      'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own',
      'same', 'so', 'than', 'too', 'very', 'just', 'also', 'now', 'here',
      'there', 'then', 'once', 'if', 'because', 'while', 'although', 'though',
      'after', 'before', 'since', 'until', 'unless', 'however', 'therefore',
      'thus', 'hence', 'their', 'them', 'his', 'her', 'him', 'my', 'your',
      'our', 'any', 'about', 'into', 'through', 'during', 'over', 'under',
      'again', 'further', 'then', 'once', 'upon', 'per', 'etc', 'via'
    ])
    
    // Patterns that indicate important sentences
    this.importancePatterns = [
      /\b(important|key|crucial|essential|fundamental|significant|notable)\b/i,
      /\b(defined as|means that|refers to|known as|called)\b/i,
      /\b(always|never|must|should|cannot)\b/i,
      /\b(because|therefore|thus|hence|consequently|as a result)\b/i,
      /\b(first|second|third|finally|in conclusion)\b/i,
      /\b(error|mistake|bias|fallacy|problem|issue)\b/i,
      /\b(principle|rule|law|theory|concept|idea)\b/i
    ]
  }
  
  /**
   * Generate quiz questions from text using local heuristics
   */
  async generate(text, count, options = {}) {
    const sentences = this.extractSentences(text)
    const importantSentences = this.rankSentences(sentences)
    const keyTerms = this.extractKeyTerms(text)
    
    const questions = []
    const usedSentences = new Set()
    
    // Distribution of question types and difficulties
    const typeDistribution = this.getTypeDistribution(count)
    const difficultyDistribution = this.getDifficultyDistribution(count)
    
    let typeIndex = 0
    let difficultyIndex = 0
    
    for (let i = 0; i < count && i < importantSentences.length; i++) {
      const sentence = importantSentences[i]
      if (usedSentences.has(sentence.text)) continue
      usedSentences.add(sentence.text)
      
      const questionType = typeDistribution[typeIndex % typeDistribution.length]
      const difficulty = difficultyDistribution[difficultyIndex % difficultyDistribution.length]
      
      const question = this.generateQuestion(
        sentence,
        questionType,
        difficulty,
        keyTerms,
        importantSentences
      )
      
      if (question) {
        questions.push(question)
        typeIndex++
        difficultyIndex++
      }
    }
    
    // Shuffle to mix up types and difficulties
    return this.shuffle(questions).slice(0, count)
  }
  
  /**
   * Extract sentences from text
   */
  extractSentences(text) {
    // Split on sentence boundaries, keeping track of position
    const sentenceRegex = /[^.!?]+[.!?]+/g
    const sentences = []
    let match
    let position = 0
    
    while ((match = sentenceRegex.exec(text)) !== null) {
      const sentence = match[0].trim()
      // Filter out very short or very long sentences
      if (sentence.length > 30 && sentence.length < 500) {
        sentences.push({
          text: sentence,
          position: position,
          words: sentence.split(/\s+/)
        })
      }
      position++
    }
    
    return sentences
  }
  
  /**
   * Rank sentences by importance for question generation
   */
  rankSentences(sentences) {
    return sentences
      .map(sentence => ({
        ...sentence,
        score: this.scoreSentence(sentence)
      }))
      .sort((a, b) => b.score - a.score)
  }
  
  /**
   * Score a sentence based on importance indicators
   */
  scoreSentence(sentence) {
    let score = 0
    
    // Check for importance patterns
    for (const pattern of this.importancePatterns) {
      if (pattern.test(sentence.text)) {
        score += 2
      }
    }
    
    // Longer sentences (but not too long) tend to be more informative
    const wordCount = sentence.words.length
    if (wordCount >= 10 && wordCount <= 30) {
      score += 1
    }
    
    // Sentences with capitalized words (proper nouns, concepts) are often important
    const capitalizedWords = sentence.words.filter(w => 
      /^[A-Z][a-z]/.test(w) && !this.isFirstWord(w, sentence.text)
    )
    score += Math.min(capitalizedWords.length, 3)
    
    // Sentences with numbers or statistics
    if (/\d+/.test(sentence.text)) {
      score += 1
    }
    
    return score
  }
  
  /**
   * Check if a word is the first word in a sentence
   */
  isFirstWord(word, sentence) {
    return sentence.trim().startsWith(word)
  }
  
  /**
   * Extract key terms from text
   */
  extractKeyTerms(text) {
    const words = text.toLowerCase().split(/\s+/)
    const wordFreq = new Map()
    
    for (const word of words) {
      const cleaned = word.replace(/[^a-z]/g, '')
      if (cleaned.length > 3 && !this.stopWords.has(cleaned)) {
        wordFreq.set(cleaned, (wordFreq.get(cleaned) || 0) + 1)
      }
    }
    
    // Sort by frequency and return top terms
    return Array.from(wordFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50)
      .map(([term]) => term)
  }
  
  /**
   * Get distribution of question types
   */
  getTypeDistribution(count) {
    const types = [
      QUESTION_TYPES.FREE_RECALL,
      QUESTION_TYPES.APPLICATION,
      QUESTION_TYPES.FILL_IN_BLANK,
      QUESTION_TYPES.COMPARISON,
      QUESTION_TYPES.COUNTER_EXAMPLE
    ]
    
    const distribution = []
    for (let i = 0; i < count; i++) {
      distribution.push(types[i % types.length])
    }
    return this.shuffle(distribution)
  }
  
  /**
   * Get distribution of difficulties
   */
  getDifficultyDistribution(count) {
    // Weight towards medium difficulty, with some easy and hard
    const distribution = []
    const easyCount = Math.ceil(count * 0.25)
    const hardCount = Math.ceil(count * 0.25)
    const mediumCount = count - easyCount - hardCount
    
    for (let i = 0; i < easyCount; i++) distribution.push(DIFFICULTY.EASY)
    for (let i = 0; i < mediumCount; i++) distribution.push(DIFFICULTY.MEDIUM)
    for (let i = 0; i < hardCount; i++) distribution.push(DIFFICULTY.HARD)
    
    return this.shuffle(distribution)
  }
  
  /**
   * Generate a specific question based on type and difficulty
   */
  generateQuestion(sentence, type, difficulty, keyTerms, allSentences) {
    const id = `q-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    switch (type) {
      case QUESTION_TYPES.FREE_RECALL:
        return this.generateFreeRecallQuestion(id, sentence, difficulty)
      
      case QUESTION_TYPES.APPLICATION:
        return this.generateApplicationQuestion(id, sentence, difficulty)
      
      case QUESTION_TYPES.COMPARISON:
        return this.generateComparisonQuestion(id, sentence, difficulty, allSentences)
      
      case QUESTION_TYPES.COUNTER_EXAMPLE:
        return this.generateCounterExampleQuestion(id, sentence, difficulty)
      
      case QUESTION_TYPES.FILL_IN_BLANK:
        return this.generateFillInBlankQuestion(id, sentence, difficulty, keyTerms)
      
      default:
        return this.generateFreeRecallQuestion(id, sentence, difficulty)
    }
  }
  
  /**
   * Generate a free recall question
   * "Explain the concept of X in your own words"
   */
  generateFreeRecallQuestion(id, sentence, difficulty) {
    const concept = this.extractMainConcept(sentence.text)
    
    const prompts = {
      [DIFFICULTY.EASY]: [
        `What does the text say about "${concept}"?`,
        `Describe what you remember about "${concept}".`
      ],
      [DIFFICULTY.MEDIUM]: [
        `Explain the concept of "${concept}" in your own words.`,
        `Summarize the key points about "${concept}".`
      ],
      [DIFFICULTY.HARD]: [
        `Without looking, explain "${concept}" and why it matters.`,
        `Teach someone else about "${concept}" based on what you read.`
      ]
    }
    
    const promptOptions = prompts[difficulty]
    const question = promptOptions[Math.floor(Math.random() * promptOptions.length)]
    
    return {
      id,
      type: QUESTION_TYPES.FREE_RECALL,
      difficulty,
      question,
      answer: sentence.text,
      context: this.getContext(sentence),
      concept
    }
  }
  
  /**
   * Generate an application question
   * "Describe a real-life situation where this might occur"
   */
  generateApplicationQuestion(id, sentence, difficulty) {
    const concept = this.extractMainConcept(sentence.text)
    
    const prompts = {
      [DIFFICULTY.EASY]: [
        `Can you think of an example of "${concept}"?`,
        `Where might you see "${concept}" in everyday life?`
      ],
      [DIFFICULTY.MEDIUM]: [
        `Describe a real-life situation where "${concept}" applies.`,
        `How might "${concept}" affect decision-making in your life?`
      ],
      [DIFFICULTY.HARD]: [
        `Design a scenario that demonstrates "${concept}" in action.`,
        `How would you recognize "${concept}" happening to yourself?`
      ]
    }
    
    const promptOptions = prompts[difficulty]
    const question = promptOptions[Math.floor(Math.random() * promptOptions.length)]
    
    return {
      id,
      type: QUESTION_TYPES.APPLICATION,
      difficulty,
      question,
      answer: `Reference: ${sentence.text}\n\nThink about situations where this concept would be relevant and how it might manifest.`,
      context: this.getContext(sentence),
      concept
    }
  }
  
  /**
   * Generate a comparison question
   * "What's the difference between X and Y?"
   */
  generateComparisonQuestion(id, sentence, difficulty, allSentences) {
    const concept1 = this.extractMainConcept(sentence.text)
    
    // Find another sentence with a different concept to compare
    const otherSentence = allSentences.find(s => 
      s.text !== sentence.text && 
      this.extractMainConcept(s.text) !== concept1
    )
    
    const concept2 = otherSentence 
      ? this.extractMainConcept(otherSentence.text)
      : 'related concepts'
    
    const prompts = {
      [DIFFICULTY.EASY]: [
        `What do you remember about "${concept1}"?`
      ],
      [DIFFICULTY.MEDIUM]: [
        `How does "${concept1}" relate to other ideas in the text?`,
        `What distinguishes "${concept1}" from similar concepts?`
      ],
      [DIFFICULTY.HARD]: [
        `Compare and contrast "${concept1}" with "${concept2}".`,
        `What are the key differences between "${concept1}" and "${concept2}"?`
      ]
    }
    
    const promptOptions = prompts[difficulty]
    const question = promptOptions[Math.floor(Math.random() * promptOptions.length)]
    
    const answer = otherSentence && difficulty === DIFFICULTY.HARD
      ? `Concept 1: ${sentence.text}\n\nConcept 2: ${otherSentence.text}`
      : sentence.text
    
    return {
      id,
      type: QUESTION_TYPES.COMPARISON,
      difficulty,
      question,
      answer,
      context: this.getContext(sentence),
      concept: concept1
    }
  }
  
  /**
   * Generate a counter-example question
   * "When would this principle NOT apply?"
   */
  generateCounterExampleQuestion(id, sentence, difficulty) {
    const concept = this.extractMainConcept(sentence.text)
    
    const prompts = {
      [DIFFICULTY.EASY]: [
        `Is "${concept}" always true? Why or why not?`
      ],
      [DIFFICULTY.MEDIUM]: [
        `What are the limitations of "${concept}"?`,
        `When might "${concept}" not apply?`
      ],
      [DIFFICULTY.HARD]: [
        `Construct a scenario where "${concept}" would fail or be misleading.`,
        `What would be a valid counterargument to "${concept}"?`
      ]
    }
    
    const promptOptions = prompts[difficulty]
    const question = promptOptions[Math.floor(Math.random() * promptOptions.length)]
    
    return {
      id,
      type: QUESTION_TYPES.COUNTER_EXAMPLE,
      difficulty,
      question,
      answer: `Reference: ${sentence.text}\n\nConsider edge cases, exceptions, or situations where this doesn't hold.`,
      context: this.getContext(sentence),
      concept
    }
  }
  
  /**
   * Generate a fill-in-the-blank question
   */
  generateFillInBlankQuestion(id, sentence, difficulty, keyTerms) {
    // Find a key term in this sentence to blank out
    const words = sentence.text.split(/\s+/)
    let blankWord = null
    let blankIndex = -1
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i].toLowerCase().replace(/[^a-z]/g, '')
      if (keyTerms.includes(word) && word.length > 3) {
        blankWord = words[i]
        blankIndex = i
        break
      }
    }
    
    // If no key term found, pick a significant word
    if (!blankWord) {
      for (let i = 0; i < words.length; i++) {
        const word = words[i].toLowerCase().replace(/[^a-z]/g, '')
        if (word.length > 5 && !this.stopWords.has(word)) {
          blankWord = words[i]
          blankIndex = i
          break
        }
      }
    }
    
    if (!blankWord) {
      // Fallback to free recall if no suitable word found
      return this.generateFreeRecallQuestion(id, sentence, difficulty)
    }
    
    // Create the blanked sentence
    const blankedWords = [...words]
    blankedWords[blankIndex] = '_____'
    const blankedSentence = blankedWords.join(' ')
    
    const prompts = {
      [DIFFICULTY.EASY]: `Fill in the blank:\n\n"${blankedSentence}"`,
      [DIFFICULTY.MEDIUM]: `Complete this sentence from memory:\n\n"${blankedSentence}"`,
      [DIFFICULTY.HARD]: `Without any hints, what word completes this?\n\n"${blankedSentence}"`
    }
    
    return {
      id,
      type: QUESTION_TYPES.FILL_IN_BLANK,
      difficulty,
      question: prompts[difficulty],
      answer: `The missing word is: "${blankWord}"\n\nFull sentence: ${sentence.text}`,
      context: this.getContext(sentence),
      concept: blankWord.toLowerCase().replace(/[^a-z]/g, ''),
      blankWord
    }
  }
  
  /**
   * Extract the main concept from a sentence
   */
  extractMainConcept(text) {
    // Look for phrases like "X is defined as", "the concept of X", etc.
    const patterns = [
      /(?:the\s+)?concept\s+of\s+["']?([^"',.\s]+(?:\s+[^"',.\s]+)?)/i,
      /["']([^"']+)["']\s+(?:is|means|refers)/i,
      /(?:called|known\s+as|termed)\s+["']?([^"',.\s]+(?:\s+[^"',.\s]+)?)/i,
      /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:is|are|was|were)/
    ]
    
    for (const pattern of patterns) {
      const match = text.match(pattern)
      if (match && match[1]) {
        return match[1].trim()
      }
    }
    
    // Fallback: extract first significant noun phrase
    const words = text.split(/\s+/)
    const significantWords = words.filter(w => {
      const cleaned = w.toLowerCase().replace(/[^a-z]/g, '')
      return cleaned.length > 4 && !this.stopWords.has(cleaned)
    })
    
    if (significantWords.length > 0) {
      return significantWords[0].replace(/[^a-zA-Z]/g, '')
    }
    
    return 'this concept'
  }
  
  /**
   * Get context around a sentence (helpful hint)
   */
  getContext(sentence) {
    // Return a shortened version as context hint
    const words = sentence.words.slice(0, 5).join(' ')
    return words + '...'
  }
  
  /**
   * Fisher-Yates shuffle
   */
  shuffle(array) {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }
}

// Export the generator factory
// This allows easy swapping to LLM-based generation later
let generatorInstance = null

export function getQuizGenerator(type = 'local') {
  if (type === 'local') {
    if (!generatorInstance) {
      generatorInstance = new LocalQuizGenerator()
    }
    return generatorInstance
  }
  
  // Future: Add LLM generator here
  // if (type === 'llm') {
  //   return new LLMQuizGenerator(apiKey)
  // }
  
  throw new Error(`Unknown generator type: ${type}`)
}

/**
 * Main function to generate quiz questions
 * @param {string[]} words - Array of words the user has read
 * @param {number} currentIndex - Current word index (how far user has read)
 * @param {number} count - Number of questions to generate
 * @returns {Promise<Array<Question>>}
 */
export async function generateQuiz(words, currentIndex, count = 10) {
  // Get the text the user has read so far
  const readWords = words.slice(0, currentIndex + 1)
  const text = readWords.join(' ')
  
  // Need minimum amount of text to generate meaningful questions
  if (readWords.length < 100) {
    throw new Error('Please read more content before taking a quiz (at least 100 words)')
  }
  
  const generator = getQuizGenerator('local')
  return generator.generate(text, count)
}

/**
 * Get human-readable labels for question types
 */
export function getQuestionTypeLabel(type) {
  const labels = {
    [QUESTION_TYPES.FREE_RECALL]: 'Free Recall',
    [QUESTION_TYPES.APPLICATION]: 'Application',
    [QUESTION_TYPES.COMPARISON]: 'Comparison',
    [QUESTION_TYPES.COUNTER_EXAMPLE]: 'Critical Thinking',
    [QUESTION_TYPES.FILL_IN_BLANK]: 'Fill in the Blank'
  }
  return labels[type] || type
}

/**
 * Get human-readable labels for difficulty
 */
export function getDifficultyLabel(difficulty) {
  const labels = {
    [DIFFICULTY.EASY]: 'Easy',
    [DIFFICULTY.MEDIUM]: 'Medium',
    [DIFFICULTY.HARD]: 'Hard'
  }
  return labels[difficulty] || difficulty
}
