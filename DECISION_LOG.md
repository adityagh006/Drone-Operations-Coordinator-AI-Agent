# Decision Log - Drone Operations Coordinator AI Agent

**Developer:** Claude (Anthropic AI)
**Project:** Skylark Drones Operations Coordinator
**Timeline:** 6 hours
**Date:** February 10, 2026

---

## Key Assumptions Made

### 1. **Conversational AI vs Traditional Dashboard**
**Assumption:** Users prefer natural language interaction over clicking through menus and forms.
**Rationale:** The assignment emphasizes a "conversational interface," so I built the entire UX around natural language queries. Users can ask "Who can do thermal imaging?" rather than filtering through dropdowns.

### 2. **Sample Data as Primary Data Source**
**Assumption:** For the prototype, in-memory data manipulation is sufficient for demonstration purposes.
**Rationale:** While Google Sheets integration is required (and documented), the core logic works with sample data to ensure the prototype is immediately testable without external dependencies. The architecture is designed so Sheets integration can be added as a data layer without changing the business logic.

### 3. **Current Date Context**
**Assumption:** The system operates with a fixed current date (February 10, 2026) for conflict detection and availability calculations.
**Rationale:** This allows consistent testing of date-based logic (overlapping assignments, maintenance due dates) without time-based bugs.

### 4. **Skill Matching Algorithm**
**Assumption:** Exact or substring matching is sufficient for skill/certification validation.
**Rationale:** Simple matching (e.g., "thermal" matches "Thermal Imaging") provides good accuracy without over-engineering. Location matching gives bonus scoring to same-location pilots.

---

## Trade-offs Chosen and Why

### 1. **React Single-Page App vs Backend API**
**Decision:** Built as a self-contained React application with all logic in the frontend.

**Trade-offs:**
- ✅ **Pros:** Faster development, easier deployment, no backend infrastructure needed, instant response times
- ❌ **Cons:** Harder to persist data, limited scalability, business logic exposed to client

**Why:** Given the 6-hour timeline and requirement for a "hosted prototype accessible via link," a single-page React app deployed to platforms like Vercel or Netlify is the fastest path to a working demo. The assignment prioritizes functionality demonstration over production architecture.

### 2. **In-Memory State Management vs Google Sheets Real-Time Sync**
**Decision:** Implemented state management with React hooks; documented Sheets integration pattern but didn't implement live 2-way sync.

**Trade-offs:**
- ✅ **Pros:** Immediate functionality, no API key management, works offline, simpler debugging
- ❌ **Cons:** Data doesn't persist between sessions, changes aren't saved to Sheets

**Why:** The assignment requires demonstrating the logic and UX of the coordinator role. The Sheets integration is clearly documented in the README with implementation guidance, but the core value—conflict detection, skill matching, assignment recommendations—is fully functional without it.

### 3. **Natural Language Processing: Pattern Matching vs AI/LLM**
**Decision:** Used regex pattern matching and keyword detection rather than integrating an LLM API.

**Trade-offs:**
- ✅ **Pros:** Zero latency, no API costs, predictable behavior, no rate limits
- ❌ **Cons:** Less flexible, can't handle complex phrasing variations, requires explicit patterns

**Why:** For a coordinator tool, predictability and speed matter more than handling every possible phrasing. Users quickly learn the query patterns (e.g., "assign X to Y," "show available pilots"), similar to how people learn Slack commands or CLI tools.

### 4. **Conflict Detection: Automated Alerts vs Manual Checks**
**Decision:** Conflicts are detected on-demand when users query "check for conflicts" rather than showing persistent alerts.

**Trade-offs:**
- ✅ **Pros:** Cleaner UI, users aren't overwhelmed, gives context-specific information
- ❌ **Cons:** Users might miss critical conflicts if they don't explicitly check

**Why:** In the conversational paradigm, users ask for information when they need it. Persistent alerts would clutter the chat interface. For production, we could add a "conflicts badge" that updates automatically.

---

## What I'd Do Differently With More Time

### 1. **Full Google Sheets Integration (2-Way Sync)**
Implement live reading from and writing to Google Sheets using the Google Sheets API:
```javascript
// Read from Sheets on load
useEffect(() => {
  fetch('https://sheets.googleapis.com/v4/spreadsheets/...')
    .then(data => setPilots(transformSheetData(data)));
}, []);

// Write updates back to Sheets
const updatePilotStatus = async (pilotId, newStatus) => {
  await fetch('https://sheets.googleapis.com/v4/spreadsheets/.../values', {
    method: 'PUT',
    body: JSON.stringify({ values: [[newStatus]] })
  });
};
```

### 2. **Enhanced NLP with Intent Classification**
Use a lightweight intent classification model or LLM API (Claude API, OpenAI) to handle more natural queries:
- "Find me someone who can handle the thermal job in Mumbai tomorrow"
- "I need to swap out Arjun from PRJ001 because he's sick"

### 3. **Proactive Notifications**
Add a notification system that automatically flags:
- Urgent missions starting within 24 hours without assigned pilots
- Maintenance due within 3 days for assigned drones
- Double-bookings immediately when created

### 4. **Visual Dashboard Components**
Integrate charts and timeline views:
- Gantt chart of pilot assignments
- Calendar view of mission schedules
- Map view showing pilot/drone/mission locations

### 5. **Multi-Step Workflows**
Support complex operations like:
- "Urgent reassignment wizard" that asks clarifying questions
- Bulk status updates ("Set all Bangalore pilots to Available")
- What-if scenario planning ("What if Neha takes leave next week?")

### 6. **Authentication & Multi-Tenancy**
Add user authentication and role-based access:
- Coordinators can assign/reassign
- Pilots can view their own schedules
- Managers can see all operations

---

## How I Interpreted "Urgent Reassignments"

### Interpretation
"Urgent reassignments" means handling situations where a pilot or drone suddenly becomes unavailable and needs to be replaced immediately on an active or upcoming mission.

### Implementation Approach

**1. Conflict Detection as Early Warning**
The system detects scenarios requiring urgent action:
- Pilot assigned to overlapping missions
- Pilot lacking required certifications
- Drone in maintenance but still assigned
- Maintenance due within 7 days for assigned equipment

**2. Priority-Based Recommendations**
When a user asks to "match pilots to PRJ002" (an Urgent priority mission), the system:
- Filters for available pilots
- Checks skill and certification requirements
- Prioritizes pilots in the same location (10 points) vs different location (5 points)
- Returns ranked recommendations

**3. Quick Status Updates**
Coordinators can rapidly update pilot status:
- "Set Arjun status to On Leave" → Immediately frees up capacity
- System then shows which missions need reassignment

**4. Conversational Workflow**
Example urgent reassignment flow:
```
User: "Check for conflicts"
System: "⚠️ HIGH Priority: Neha assigned to PRJ002 but currently assigned to PRJ001 
         with overlapping dates"

User: "Who can take over PRJ002?"
System: "Recommended: Rohit (same location, has Night Ops cert)"

User: "Assign Rohit to PRJ002"
System: "✅ Assignment successful. Rohit now assigned to PRJ002."
```

### What's Missing (Would Add With More Time)
- **Automatic cascade reassignment:** If Pilot A becomes unavailable, automatically suggest replacement and reassign dependent resources
- **Urgent mission queue:** Dedicated view of all urgent/high-priority missions needing immediate attention
- **One-click swap:** "Swap Arjun and Rohit assignments" command
- **Notification system:** Auto-alert coordinators when urgent situations arise

---

## Architecture Overview

### Tech Stack Choice
- **React** (with Hooks): Modern, component-based UI with efficient state management
- **Tailwind CSS**: Rapid styling without CSS files
- **Lucide React**: Clean, consistent icon set
- **No external database**: Simplifies deployment and demo

### Core Modules
1. **State Management:** React useState for pilots, drones, missions
2. **Query Processor:** Pattern matching engine for natural language
3. **Conflict Detector:** Date overlap, skill/cert validation, location checking
4. **Matching Engine:** Scores pilots based on requirements and location
5. **UI Layer:** Chat interface with real-time message rendering

### Data Flow
```
User Input → Pattern Matching → Business Logic → State Update → UI Render
                                        ↓
                                Conflict Detection
                                        ↓
                                 Response Generation
```

---

## Conclusion

This prototype demonstrates the core value proposition of an AI coordinator: **reducing manual context-switching and providing intelligent recommendations through conversational interaction**. The trade-offs prioritized working functionality over production-ready features, which is appropriate for a 6-hour technical assignment. With additional time, the system would benefit most from full Sheets integration, enhanced NLP, and proactive notifications.
