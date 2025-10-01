# Notion-like Workspace Application

## Overview
This is a Notion-like workspace application built with React, TypeScript, Vite, and shadcn-ui. It features a sidebar navigation, workspace management, and a block-based editor interface.

## Project Architecture

### Tech Stack
- **Frontend Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 5.4.19
- **UI Components**: shadcn-ui (Radix UI components)
- **Styling**: Tailwind CSS with custom theming
- **Routing**: React Router DOM 6.30.1
- **State Management**: Zustand 5.0.8
- **Forms**: React Hook Form with Zod validation
- **Data Fetching**: TanStack Query (React Query) 5.83.0

### Project Structure
```
src/
├── components/
│   ├── notion/          # Notion-like editor components
│   │   ├── blocks/      # Block types (Callout, Code, Image, Toggle, Video)
│   │   ├── Block.tsx
│   │   ├── BlockMenu.tsx
│   │   ├── BlockWrapper.tsx  # Shared wrapper for drag-and-drop and add-block functionality
│   │   ├── DatabaseView.tsx
│   │   ├── Editor.tsx
│   │   ├── NotionLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── Topbar.tsx
│   └── ui/              # shadcn-ui components
├── hooks/               # Custom React hooks
├── lib/                 # Utility functions
├── pages/               # Page components
│   ├── Index.tsx
│   └── NotFound.tsx
├── stores/              # Zustand stores
│   └── notionStore.ts
└── types/               # TypeScript type definitions
    └── notion.ts
```

## Development Setup

### Running Locally
The project is configured to run on port 5000 with the Vite dev server:
```bash
npm install
npm run dev
```

### Build Commands
- `npm run build` - Production build
- `npm run build:dev` - Development build
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Replit Configuration

### Workflow
- **Name**: Start application
- **Command**: `npm run dev`
- **Port**: 5000 (configured for Replit's webview)
- **Host**: 0.0.0.0 (allows access through Replit's proxy)
- **Allowed Hosts**: true (critical for Replit proxy compatibility)

### Deployment
- **Target**: Autoscale (stateless frontend)
- **Build**: `npm run build`
- **Run**: `npm start` (runs `vite preview --host 0.0.0.0 --port 5000`)

## Recent Changes

### October 1, 2025 (Latest)
- Implemented Notion-style drag-and-drop functionality for reordering blocks
- Added inline "+" buttons to insert new blocks between existing ones
- Created BlockWrapper component for consistent drag-and-drop UI across all block types
- Enhanced store with addBlockAfter() and reorderBlocks() functions
- Added visual feedback during drag operations with tooltips ("Arraste para mover")
- All block types now support drag-and-drop (text, headings, callouts, toggles, images, videos, code, etc.)

### October 1, 2025
- Completed GitHub import setup for Replit environment
- Verified Vite configuration (port 5000, host 0.0.0.0, allowedHosts: true)
- Installed all npm dependencies
- Set up "Start application" workflow with webview output on port 5000
- Added `start` script for production deployment
- Configured autoscale deployment with build and start commands
- Tested and verified application is running correctly

### September 30, 2025
- Configured Vite to work with Replit environment
- Changed server port from 8080 to 5000
- Updated host configuration to 0.0.0.0 for Replit proxy compatibility
- Set up workflow for development server
- Configured deployment settings for production

## Key Features
- Block-based editor similar to Notion
- Sidebar navigation with workspace management
- **Drag-and-drop functionality** to reorder blocks (using HTML5 drag-and-drop API)
- **Inline "+" buttons** to add new blocks between existing ones
- Support for multiple block types:
  - Callout blocks
  - Code blocks with syntax highlighting
  - Image blocks
  - Toggle/collapsible blocks
  - Video blocks
  - Text, headings, lists, todos, quotes, dividers, and more
- Database view functionality
- Responsive design with Tailwind CSS
- Dark mode support (next-themes integration)
- Visual feedback with tooltips during drag operations
