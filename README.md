# 251015_AuroraCalendar

251015_AuroraCalendar is a Next.js 14 application that reimagines a weekly calendar with vibrant aurora-inspired styling. Drag-and-drop scheduling, quick event creation, and responsive design help teams or individuals map their week without feeling trapped in monochrome grids.

## Features
- Modern weekly grid layout with animated gradients and subtle glassmorphism for a premium look.
- Event cards with start/end times, color tags, and drag handles for easy rescheduling.
- Slide-in event editor panel with presets for titles, durations, and attendees.
- Keyboard shortcuts and context menus for rapid creation, duplication, and deletion.
- Persistent state backed by local storage (or an optional API layer) so sessions pick up where you left off.

## Getting Started
1. Install dependencies: `npm install`
2. Run the development server: `npm run dev`
3. Open the app at `http://localhost:3000/`
4. Build for production: `npm run build`
5. Start the production server: `npm run start`

## Controls
- **Drag & drop:** Grab event cards to move them between days or adjust times vertically.
- **Resize handles:** Stretch the top or bottom of an event card to fine-tune its duration.
- **New events:** Click empty cells or use the “New Event” button to open the editor panel.
- **Keyboard commands:** Use `Del` to remove, `Ctrl/Cmd + D` to duplicate, and arrow keys for quick navigation.
- **Color tags:** Assign categories with the color picker to visualize priorities at a glance.
