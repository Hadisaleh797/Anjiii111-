# ✨ Anjiii111

**Your journey to becoming your best self**

A beautiful, minimalist web app designed to help you track your goals, journal your progress, and build sustainable habits. Perfect for personal growth and daily transformation.

## 🌟 Features

- **🎯 Goals Tracker** - Set and track your daily goals with a clean, intuitive interface
- **📖 Daily Journal** - Reflect on your progress with date-based journaling that persists across days
- **💬 Mood Tracking** - Track your emotional journey with mood selection and custom mood notes
- **🔥 Habit Streaks** - Build and maintain habit streaks for consistency
- **💧 Water Intake Tracker** - Monitor your daily water intake with visual progress bar
- **✅ Daily Checklist** - Create and track daily habits that reset each day
- **💖 Affirmations** - Get daily affirmations to inspire you on your journey
- **📸 Vision Board** - Upload images to visualize your dreams and goals
- **📱 PWA Ready** - Install as an app on iOS, Android, or desktop
- **🔐 Offline First** - All data stored locally on your device
- **💾 Persistent Storage** - Your data is saved automatically and persists across sessions

## 🚀 Getting Started

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/Anjiii111.git
cd Anjiii111
```

2. No build required! Just open `index.html` in your browser:
```bash
# Using a simple HTTP server
python -m http.server 8000
# Then visit http://localhost:8000
```

### Usage

- **Set Goals**: Type a goal and click "Add"
- **Journal**: Select a date, write your thoughts, select your mood, and save
- **Track Habits**: Mark habits as done daily to build streaks
- **Add Images**: Upload images for your vision board
- **Get Inspired**: Click "Inspire Me" for daily affirmations

## 📱 Install as App

### iOS (Safari)
1. Open the app in Safari
2. Tap the Share button (↗️)
3. Tap "Add to Home Screen"
4. Choose a name and tap "Add"

### Android (Chrome)
1. Open the app in Chrome
2. Tap the three dots (⋮)
3. Tap "Install app" or "Add to Home screen"

### Desktop
1. Open in Chrome or Edge
2. Click the install icon in the address bar
3. Follow the prompts

## 🏗️ Project Structure

```
Anjiii111/
├── index.html          # Main HTML file
├── script.js           # Application logic
├── style.css           # Styling and animations
├── manifest.json       # PWA manifest
├── sw.js              # Service Worker (offline support)
├── icon.svg           # App icon
└── README.md          # This file
```

## 🛠️ Tech Stack

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with gradients and animations
- **Vanilla JavaScript** - No dependencies
- **LocalStorage** - Client-side data persistence
- **Service Workers** - Offline functionality
- **Progressive Web App** - Install and run as native app

## 💾 Data Storage

All data is stored locally in your browser using `localStorage`. No data is sent to any server. Your privacy is protected.

Data includes:
- Goals (per session)
- Journal entries (per date)
- Habits and streaks
- Daily habits checklist
- Mood tracking
- Vision board images (as base64)

## 🎨 Design

Built with a beautiful purple gradient color scheme featuring:
- `#c9a8d8` - Primary accent
- `#8b5cf6` - Primary color
- `#7fd8ff` - Secondary accent
- Clean, modern typography using Poppins and Playfair Display

## 📝 Features Breakdown

### Daily Journal
- Save entries per date
- Track mood with emojis
- Word count tracking
- Previous entries persist when you return to a date

### Goals
- Add, complete, and delete goals
- Visual strikethrough for completed goals
- Progress counter showing completed goals

### Habits
- Regular habit streaks
- Special water intake tracker
- Visual progress bars
- Mark done and undo functionality

### Daily Habits
- Separate checklist that resets each day
- Quick checkoff for daily tasks

### Affirmations
- Random daily affirmations
- 20+ positive messages
- Smooth fade transitions

## 🔧 Customization

### Change Colors
Edit the CSS variables in `style.css`:
```css
:root {
  --primary-600: #8b5cf6;
  --primary-400: #c9a8d8;
  --accent: #7fd8ff;
  /* ... more colors */
}
```

### Add More Affirmations
Edit the `affirmations` array in `script.js`:
```javascript
const affirmations = [
  "Your affirmation here",
  // ... add more
];
```

### Change Default Habits
Edit the habits initialization in `script.js`:
```javascript
habits = [
  { name: "Your Habit", streak: 0, lastDate: null },
  // ... add more
];
```

## 📲 Browser Compatibility

- ✅ Chrome/Edge (latest)
- ✅ Safari (latest)
- ✅ Firefox (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

Feel free to fork and submit pull requests!

## 📄 License

MIT License - feel free to use this for personal or commercial projects

## 💖 Built with Love

Made with ❤️ for anyone wanting to become their best self.

---

**Ready to start your journey?** Open `index.html` now and begin your transformation! ✨
