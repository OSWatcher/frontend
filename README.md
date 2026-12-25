# OSWatcher Frontend

Vue.js application for exploring operating system analysis data with commit history, filesystem inspection, and optional authentication.

## Quick Start

This frontend needs a running OSWatcher API. The [oswatcher](https://github.com/OSWatcher/oswatcher) Docker Compose stack provides it, along with Neo4j and MinIO: follow its setup first.

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env if your API is not on http://localhost:4000

# Start development server
npm run dev
```

## Development Commands

```bash
npm run dev         # Start development server with hot reload
npm run build       # Build for production
npm run preview     # Preview production build
npm run lint        # Run ESLint with auto-fix
npm run type-check  # Run TypeScript checks
npm run format      # Format code with Prettier
npm run generate    # Generate GraphQL types from schema
```

## Documentation

```bash
npm run docs:dev    # Start documentation server
npm run docs:build  # Build documentation
```

## Configuration

### Required Environment Variables

- `VITE_OSWATCHER_API_URI` - GraphQL API endpoint (also used for blob downloads via `/blob/:hash`)

See `.env.example` for configuration details.

## Tech Stack

- Vue 3 + TypeScript + Composition API
- Naive UI component library
- Apollo Client (GraphQL)
- Vite build tool
- D3.js for visualizations

## License

See LICENSE file for details.
