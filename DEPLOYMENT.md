# Quick Deployment Guide

## 🚀 Instant Deployment (Recommended)

The easiest way to deploy this application is using the standalone `index.html` file.

### Option 1: Netlify Drop (60 seconds)

1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag and drop the `index.html` file
3. Get your live URL immediately!

### Option 2: Vercel (Static Site)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel index.html
```

3. Follow the prompts and get your URL!

### Option 3: GitHub Pages

1. Create a new GitHub repository
2. Upload `index.html` 
3. Go to Settings → Pages
4. Select main branch as source
5. Your site will be live at `https://yourusername.github.io/repo-name`

### Option 4: Local Testing

Simply open `index.html` in any modern web browser!

Or use a local server:
```bash
# Python
python -m http.server 8000

# Node.js
npx serve .
```

Then visit `http://localhost:8000`

---

## 📦 Full React App Deployment

If you want to deploy the full React application:

### Setup

1. **Create a new React app:**
```bash
npx create-react-app skylark-drone-coordinator
cd skylark-drone-coordinator
```

2. **Install dependencies:**
```bash
npm install lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

3. **Configure Tailwind (tailwind.config.js):**
```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

4. **Create src/index.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

5. **Replace src/App.js with drone-coordinator.jsx content**

6. **Update src/index.js:**
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import DroneCoordinator from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <DroneCoordinator />
  </React.StrictMode>
);
```

### Deploy to Vercel

```bash
npm install -g vercel
npm run build
vercel
```

### Deploy to Netlify

```bash
npm run build
# Drag and drop the 'build' folder to Netlify
```

---

## 🔗 Testing the Application

Once deployed, try these queries:

1. **"Show available pilots in Bangalore"** - View roster by location
2. **"Who can do thermal imaging?"** - Search by skills
3. **"Check for conflicts"** - Run conflict detection
4. **"Match pilots to PRJ002"** - Get recommendations
5. **"Assign Arjun to PRJ001"** - Make an assignment
6. **"What drones need maintenance?"** - Check fleet status

---

## 🔧 Google Sheets Integration (Future)

To add Google Sheets integration:

1. Create a Google Cloud project
2. Enable Google Sheets API
3. Create API credentials
4. Add environment variables:
```bash
REACT_APP_GOOGLE_SHEETS_API_KEY=your_api_key
REACT_APP_SPREADSHEET_ID=your_spreadsheet_id
```

5. Implement data sync in the component (see README for code examples)

---

## 📝 Files Included

- **index.html** - Standalone application (deploy this for quickest setup)
- **drone-coordinator.jsx** - React component source code
- **README.md** - Full documentation
- **DECISION_LOG.md** - Design decisions and assumptions
- **package.json** - NPM dependencies

---

## 🎯 Submission Checklist

- [x] Working prototype accessible via link
- [x] Decision Log (2 pages)
- [x] Source code with README
- [x] Google Sheets integration documented
- [x] All core features implemented
- [x] Edge cases handled
- [x] Conversational interface
- [x] Conflict detection
- [x] Urgent reassignments support

---

**Need Help?**

If you encounter any issues:
1. Make sure you're using a modern browser (Chrome, Firefox, Edge)
2. Check the browser console for errors
3. Ensure JavaScript is enabled
4. Try the standalone index.html first

**Questions?**
See the Decision Log for implementation details and design rationale.
