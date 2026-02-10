# Skylark Drone Operations Coordinator AI Agent

An AI-powered conversational interface for managing drone operations, pilot assignments, and mission coordination.

## 🎯 Overview

This application serves as an intelligent operations coordinator that helps manage:
- **Pilot roster** and availability tracking
- **Drone fleet** inventory and maintenance
- **Mission assignments** and scheduling
- **Conflict detection** across scheduling, skills, and resources

## ✨ Key Features

### 1. Roster Management
- Query pilot availability by location, skills, or certification
- Update pilot status (Available, Assigned, On Leave, Unavailable)
- View current assignments and future availability

### 2. Assignment Tracking
- Match pilots to missions based on skills, certifications, and location
- Track active assignments across the fleet
- Handle reassignments with conflict warnings

### 3. Drone Inventory
- Query fleet by capabilities, location, and status
- Track deployment and maintenance schedules
- Flag equipment issues and maintenance due dates

### 4. Conflict Detection
- **Scheduling conflicts:** Detect overlapping pilot assignments
- **Skill mismatches:** Warn when pilots lack required skills/certifications
- **Location mismatches:** Alert when pilot and mission are in different locations
- **Equipment issues:** Flag drones in maintenance assigned to projects

### 5. Urgent Reassignments
- Priority-based mission tracking (Urgent, High, Standard)
- Quick status updates to free up capacity
- Intelligent recommendations for replacement pilots
- Automated conflict detection for rapid response

## 🏗️ Architecture

### Technology Stack
- **Frontend:** React 18 with Hooks
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **State Management:** React useState/useEffect
- **Deployment:** Static hosting (Vercel, Netlify, or similar)

### Core Components

```
DroneCoordinator (Main Component)
├── State Management
│   ├── pilots (array)
│   ├── drones (array)
│   ├── missions (array)
│   └── messages (chat history)
│
├── Business Logic
│   ├── processQuery() - Natural language query handler
│   ├── detectConflicts() - Multi-dimensional conflict detection
│   ├── matchPilotToMission() - Intelligent pilot matching
│   └── Pattern matching for various query types
│
└── UI Components
    ├── Header with status dashboard
    ├── Quick action buttons
    ├── Chat interface
    └── Input with keyboard shortcuts
```

### Data Models

**Pilot:**
```javascript
{
  pilot_id: string,
  name: string,
  skills: string (comma-separated),
  certifications: string (comma-separated),
  location: string,
  status: 'Available' | 'Assigned' | 'On Leave' | 'Unavailable',
  current_assignment: string,
  available_from: date
}
```

**Drone:**
```javascript
{
  drone_id: string,
  model: string,
  capabilities: string (comma-separated),
  status: 'Available' | 'Maintenance' | 'Assigned',
  location: string,
  current_assignment: string,
  maintenance_due: date
}
```

**Mission:**
```javascript
{
  project_id: string,
  client: string,
  location: string,
  required_skills: string (comma-separated),
  required_certs: string (comma-separated),
  start_date: date,
  end_date: date,
  priority: 'Urgent' | 'High' | 'Standard'
}
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd drone-coordinator
```

2. **Install dependencies:**
```bash
npm install react react-dom lucide-react
npm install -D tailwindcss postcss autoprefixer
```

3. **Initialize Tailwind:**
```bash
npx tailwindcss init -p
```

4. **Configure Tailwind (tailwind.config.js):**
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

5. **Create index.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

6. **Create index.js:**
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import DroneCoordinator from './drone-coordinator';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <DroneCoordinator />
  </React.StrictMode>
);
```

7. **Run locally:**
```bash
npm start
```

### Deployment

**Vercel (Recommended):**
```bash
npm install -g vercel
vercel
```

**Netlify:**
```bash
npm run build
# Drag and drop the build folder to Netlify
```

## 💬 Usage Examples

### Check Availability
```
User: "Show me available pilots in Bangalore"
System: Lists all available pilots in Bangalore with skills and certifications
```

### Skill-Based Search
```
User: "Who can do thermal imaging?"
System: Lists pilots with thermal imaging skills who are currently available
```

### Assignment
```
User: "Assign Arjun to PRJ001"
System: Validates skills/certs/location, assigns pilot, and confirms
```

### Recommendations
```
User: "Match pilots to PRJ002"
System: Ranks suitable pilots, prioritizing same-location matches
```

### Conflict Detection
```
User: "Check for conflicts"
System: Reports scheduling conflicts, skill mismatches, and equipment issues
```

### Drone Queries
```
User: "Show available drones"
User: "What drones need maintenance?"
User: "Which drones have thermal capability?"
```

### Status Updates
```
User: "Set Neha status to On Leave"
System: Updates pilot status and clears assignments
```

## 🔌 Google Sheets Integration

### Setup (Future Enhancement)

1. **Enable Google Sheets API:**
   - Go to Google Cloud Console
   - Create a new project
   - Enable Google Sheets API
   - Create credentials (API key or OAuth 2.0)

2. **Install Google API Client:**
```bash
npm install googleapis
```

3. **Read from Sheets:**
```javascript
import { google } from 'googleapis';

const sheets = google.sheets({ version: 'v4', auth: API_KEY });

const getPilots = async () => {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: 'YOUR_SHEET_ID',
    range: 'pilot_roster!A2:H100',
  });
  
  return response.data.values.map(row => ({
    pilot_id: row[0],
    name: row[1],
    skills: row[2],
    certifications: row[3],
    location: row[4],
    status: row[5],
    current_assignment: row[6],
    available_from: row[7]
  }));
};
```

4. **Write to Sheets:**
```javascript
const updatePilotStatus = async (pilotId, newStatus) => {
  // Find row number
  const row = pilots.findIndex(p => p.pilot_id === pilotId) + 2;
  
  await sheets.spreadsheets.values.update({
    spreadsheetId: 'YOUR_SHEET_ID',
    range: `pilot_roster!F${row}`,
    valueInputOption: 'RAW',
    resource: {
      values: [[newStatus]]
    }
  });
};
```

5. **Integration Points:**
   - **On Load:** Fetch all data from Sheets
   - **On Status Update:** Write changes back to pilot_roster sheet
   - **On Drone Update:** Write changes back to drone_fleet sheet
   - **Periodic Sync:** Poll for changes every 30 seconds

### Sample Google Sheets Structure

**Sheet 1: pilot_roster**
```
A          B      C                   D                    E          F          G                   H
pilot_id | name | skills            | certifications     | location | status   | current_assignment| available_from
P001     | Arjun| Mapping, Survey   | DGCA, Night Ops    | Bangalore| Available| –                 | 2026-02-05
```

**Sheet 2: drone_fleet**
```
A         B            C              D          E          F                   G
drone_id | model      | capabilities | status   | location | current_assignment| maintenance_due
D001     | DJI M300   | LiDAR, RGB   | Available| Bangalore| –                 | 2026-03-01
```

**Sheet 3: missions**
```
A          B        C          D                E                F           G           H
project_id| client | location | required_skills| required_certs | start_date| end_date  | priority
PRJ001    | Client A| Bangalore| Mapping        | DGCA           | 2026-02-06| 2026-02-08| High
```

## 🧪 Testing Scenarios

### Conflict Detection Tests

**Test 1: Scheduling Conflict**
1. Assign pilot to two overlapping missions
2. Run "Check for conflicts"
3. Should detect overlapping dates

**Test 2: Skill Mismatch**
1. Assign pilot without thermal skills to thermal mission
2. System should warn before assignment

**Test 3: Location Mismatch**
1. Assign Mumbai pilot to Bangalore project
2. Should flag location difference

**Test 4: Maintenance Conflict**
1. Set drone to "Maintenance" status
2. Try to assign to mission
3. Should detect equipment unavailability

## 📊 Conflict Detection Logic

### Scheduling Conflicts
```javascript
// Check if date ranges overlap
if ((start1 <= end2) && (start2 <= end1)) {
  // Conflict detected
}
```

### Skill Matching
```javascript
const requiredSkills = mission.required_skills.split(',').map(s => s.trim().toLowerCase());
const pilotSkills = pilot.skills.split(',').map(s => s.trim().toLowerCase());

const hasAllSkills = requiredSkills.every(required => 
  pilotSkills.some(pilotSkill => pilotSkill.includes(required))
);
```

### Certification Validation
```javascript
const requiredCerts = mission.required_certs.split(',').map(c => c.trim());
const pilotCerts = pilot.certifications.split(',').map(c => c.trim());

const hasAllCerts = requiredCerts.every(required => 
  pilotCerts.includes(required)
);
```

## 🎨 Customization

### Adding New Query Patterns
Edit the `processQuery()` function:
```javascript
if (lowerQuery.includes('your-pattern')) {
  // Your logic here
  return responseString;
}
```

### Modifying Conflict Rules
Edit the `detectConflicts()` function to add new conflict types:
```javascript
// Example: Check if pilot is too far from base
if (distanceFromBase(pilot.location, mission.location) > 500) {
  conflicts.push({
    type: 'distance_warning',
    severity: 'medium',
    message: `Pilot ${pilot.name} is >500km from mission site`
  });
}
```

## 🐛 Known Limitations

1. **No persistent storage:** Data resets on page refresh
2. **Pattern matching only:** Can't handle complex natural language variations
3. **No real-time sync:** Changes don't propagate to Google Sheets in current version
4. **Single-user:** No authentication or multi-user support
5. **Fixed date context:** Uses hardcoded current date (2026-02-10)

## 🔮 Future Enhancements

- [ ] Full 2-way Google Sheets integration
- [ ] LLM-powered natural language understanding
- [ ] Proactive conflict notifications
- [ ] Visual timeline/Gantt chart view
- [ ] Map view of pilot/drone/mission locations
- [ ] Multi-step workflow wizards
- [ ] Export reports (PDF, CSV)
- [ ] Mobile app version
- [ ] Role-based access control
- [ ] Audit log of all changes

## 📝 License

MIT License - See LICENSE file for details

## 👥 Contributing

This is a technical assignment prototype. For production use, please contact the development team.

## 📧 Support

For questions or issues, please refer to the Decision Log or contact the development team.

---

**Built for Skylark Drones Technical Assignment**
**Version:** 1.0
**Last Updated:** February 10, 2026
