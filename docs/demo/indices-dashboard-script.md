# Demo Recording Script: Indices Dashboard

## Pre-Recording Checklist
- [ ] Backend server running on port 8000
- [ ] Frontend dev server running (check actual port)
- [ ] Playwright installed (`npm install playwright`)
- [ ] Browser automation script ready
- [ ] Demos directory exists

## Recording Script Timeline

### Setup (Pre-Recording)
```bash
# Terminal 1 - Start Backend
cd backend
npm start
# Verify: Server running on http://localhost:8000

# Terminal 2 - Start Frontend  
cd frontend
npm run dev
# Note the actual port (usually 5173, 5174, 5175, 5176 due to conflicts)

# Terminal 3 - Run Demo Recorder
node demo-recorder-final.js
```

### Scene 1: Application Launch (0-3 seconds)
**Action**: Navigate to homepage
**Narration**: "Welcome to the Part-Time Trader platform. Let's explore the Live Market Indices feature."
**Technical**:
- Browser opens to `http://localhost:5176`
- Wait for full page load (networkidle state)
- Show homepage header and navigation

### Scene 2: Feature Introduction (3-8 seconds)
**Action**: Scroll to indices section
**Narration**: "Scroll down to see our real-time market indices dashboard."
**Technical**:
- Smooth scroll to "Live Market Indices" section
- Ensure section is centered in viewport
- Highlight section area with blue border

### Scene 3: Dashboard Showcase (8-15 seconds)
**Action**: Highlight index cards
**Narration**: "The dashboard displays six major market indices with real-time price updates."
**Technical**:
- Progressive highlighting of grid elements
- Show all 6 index cards: S&P 500, Dow Jones, NASDAQ, Russell 2000, VIX, FTSE 100
- Visual indicators for price changes (green/red)

### Scene 4: Responsiveness Demo (15-25 seconds)
**Action**: Page navigation demonstration
**Narration**: "The dashboard integrates seamlessly with the overall page layout."
**Technical**:
- Scroll to top of page
- Scroll to middle sections
- Scroll to bottom of page
- Show context of indices within homepage

### Scene 5: Final Feature View (25-30 seconds)
**Action**: Return to indices dashboard
**Narration**: "Real-time market data at your fingertips, powered by WebSocket technology."
**Technical**:
- Smooth scroll back to indices section
- Final showcase of grid layout
- End with clear view of all index cards

## Voice-Over Script

### Opening (0-3s)
"Welcome to Part-Time Trader's Live Market Indices Dashboard - your gateway to real-time market data."

### Feature Introduction (3-8s)
"Here we can see six major market indices displayed in an elegant, responsive grid layout."

### Technical Details (8-15s)
"Each index card shows the current price, change amount, and percentage change with color-coded indicators for quick assessment."

### Integration (15-25s)
"The dashboard seamlessly integrates into our homepage, providing immediate market insights for traders."

### Closing (25-30s)
"Powered by WebSocket technology for real-time updates, with REST API fallback ensuring reliable data delivery."

## Post-Recording Checklist
- [ ] Video file saved as `demos/indices-dashboard.webm`
- [ ] Video quality check (1920x1080, clear visuals)
- [ ] Audio quality check (if narration added)
- [ ] File size reasonable (< 50MB for 30s demo)
- [ ] Backup video files cleaned up
- [ ] Demo guide documentation updated

## Manual Recording Alternative

If automated recording fails, follow these manual steps:

1. **Setup Screen Recording**
   - Use OBS Studio or similar tool
   - Set resolution to 1920x1080
   - Configure 60fps recording

2. **Manual Navigation**
   - Open browser to homepage
   - Scroll slowly to indices section
   - Wait 3-4 seconds between actions
   - Highlight sections manually (dev tools or mouse hover)

3. **Post-Processing**
   - Trim video to 30 seconds
   - Add fade in/out transitions
   - Export as MP4 or WebM format

## Quality Standards
- **Visual Quality**: HD 1080p minimum
- **Frame Rate**: 30fps minimum for smooth motion
- **Duration**: 25-35 seconds ideal
- **File Size**: Under 50MB for web distribution
- **Audio**: Optional narration, clear and professional
- **Content**: All 6 indices visible, real-time updates shown

## Success Metrics
- All major indices visible (S&P 500, Dow, NASDAQ, Russell 2000, VIX, FTSE)
- Grid layout responsive behavior demonstrated
- Color indicators for price changes visible
- Smooth scrolling and navigation
- Professional presentation quality
- Clear demonstration of real-time capability

## Troubleshooting Recording Issues

### Browser Automation Fails
```bash
# Check Playwright installation
npx playwright install chromium

# Debug page selectors
node debug-page.js

# Verify frontend server port
curl http://localhost:5176
```

### Video Quality Issues
- Increase recording resolution in script
- Adjust slowMo parameter for better visibility
- Check browser window size matches recording resolution

### Performance Issues
- Close unnecessary applications
- Use headless mode for faster recording
- Reduce animation delays if needed

## File Organization
```
demos/
├── indices-dashboard.webm          # Main demo video
├── indices-dashboard-backup-*.webm # Backup recordings
docs/demo/
├── indices-dashboard-guide.md      # Feature documentation
└── indices-dashboard-script.md     # This script file
```
