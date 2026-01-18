# Speed Read

A speed reading application that displays words one at a time using RSVP (Rapid Serial Visual Presentation) technique. Built with React and Vite.

## Features

- **PDF Support**: Upload PDF files or choose from the built-in library
- **Adjustable Speed**: Control reading speed from 100 to 1000 words per minute
- **Progress Tracking**: Automatically saves your reading position
- **Bookmarks**: Save and jump to bookmarked positions
- **Quiz Mode**: Test your comprehension with generated questions
- **Keyboard Shortcuts**: Full keyboard navigation support

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm

### Installation

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

### Build

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Play/Pause |
| Left Arrow | Rewind 10 words |
| Right Arrow | Forward 10 words |
| Up Arrow | Increase speed |
| Down Arrow | Decrease speed |
| B | Toggle bookmarks panel |
| Q | Toggle quiz panel |
| Escape | Close panel or return to upload |

## License

MIT
