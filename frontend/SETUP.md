# Setup Instructions

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation Steps

1. **Navigate to the WebReact directory:**
   ```bash
   cd WebReact
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

## Project Structure Overview

```
WebReact/
├── public/                 # Static assets
│   ├── css/               # All CSS files (copied from original)
│   ├── js/                # JavaScript libraries
│   ├── images/            # All images
│   └── favicon/           # Favicon files
├── src/
│   ├── components/        # React components
│   │   ├── common/        # Shared components (Header, Footer)
│   │   ├── home/          # Home page sections
│   │   └── service/       # Service page sections
│   ├── data/              # JSON data files (mimics API)
│   ├── hooks/             # Custom React hooks
│   ├── pages/             # Page components
│   ├── store/             # Redux store
│   ├── styles/            # CSS imports
│   ├── App.tsx            # Main app component
│   └── main.tsx           # Entry point
└── package.json
```

## Key Features Implemented

✅ **Functional Components** - All components use React functional components with hooks
✅ **Common Navigation & Footer** - Shared across all pages
✅ **React Router** - URL-based routing for SPA functionality
✅ **Redux State Management** - Centralized state management
✅ **JSON Data** - All content stored in JSON files (ready for API integration)
✅ **Animations** - WOW.js animations preserved
✅ **Carousels** - Swiper.js for testimonials and sliders
✅ **Lazy Loading** - Images and code splitting for performance
✅ **TypeScript** - Full type safety
✅ **CSS Preserved** - All original styles maintained

## Customization

### Updating Content

All content is stored in JSON files in `src/data/`:
- Edit these files to update content
- When backend is ready, replace JSON imports with API calls

### Adding New Routes

1. Create a new page component in `src/pages/`
2. Add route in `src/App.tsx`:
   ```tsx
   <Route path="/new-page" element={<NewPage />} />
   ```
3. Update navigation in `src/data/navigation.json` if needed

### Styling

- Original CSS files are in `public/css/`
- Import additional styles in `src/styles/main.css`
- Component-specific styles can be added in component CSS files

## Building for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## Troubleshooting

### Port Already in Use
If port 3000 is in use, Vite will automatically use the next available port.

### CSS Not Loading
Make sure all CSS files are in `public/css/` and imported in `src/styles/main.css`

### Images Not Showing
Verify images are in `public/images/` and paths start with `/images/`

## Next Steps

1. Replace JSON data with API calls when backend is ready
2. Add form submission handling
3. Implement authentication if needed
4. Add more pages as required
5. Optimize images further if needed

