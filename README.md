<p align="center">
  <img src="icons/icon128.png" alt="LinkedIn Post Counter" width="80" />
</p>

<h1 align="center">📊 LinkedIn Post Counter</h1>

<p align="center">
  <strong>A sleek Chrome Extension that counts your LinkedIn posts — because LinkedIn won't.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-blue?style=flat-square" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Vanilla_JS-No_Dependencies-green?style=flat-square" alt="Vanilla JS" />
  <img src="https://img.shields.io/badge/Chrome-Extension-yellow?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Extension" />
  <img src="https://img.shields.io/badge/License-MIT-purple?style=flat-square" alt="MIT License" />
</p>

---

## 🤔 Why?

LinkedIn shows your posts but **never tells you how many you've made**. Whether you're tracking your content consistency, preparing a portfolio, or just curious — this extension solves that with a single click.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔢 **Live Post Count** | Automatically counts posts as they load in the DOM |
| 📌 **Tab Badge** | Shows the count right next to the "Posts" filter tab |
| 🧩 **Floating Widget** | Draggable, always-visible counter on the activity page |
| 📊 **Popup Dashboard** | Clean stats popup from the toolbar icon |
| 🔄 **Auto-Refresh** | Count updates live as you scroll and more posts load |
| 👥 **Follower Count** | Pulls your follower count from your profile card |
| 🎯 **Accurate Counting** | Filters out reposts and embedded shares — counts only your original posts |

---

## 🚀 Installation

### Chrome / Edge / Brave

1. **Clone** this repository:
   ```bash
   git clone https://github.com/Jasnoor-13/linkedin-post-counter.git
   ```
2. Open Chrome → navigate to `chrome://extensions/`
3. Enable **Developer Mode** (top right toggle)
4. Click **"Load unpacked"**
5. Select the `linkedin-post-counter` folder
6. Done! 🎉 You'll see the 📊 icon in your toolbar

---

## 🎯 How to Use

1. Go to your **LinkedIn profile**
2. Navigate to your **Activity** page → click the **Posts** tab
3. The **floating counter widget** appears automatically
4. **Scroll down** to load more posts — the count updates in real-time
5. Click the **📊 extension icon** in your toolbar for the popup stats dashboard
6. Hit **🔄 Rescan** anytime for an instant recount

---

## 📁 Project Structure

```
linkedin-post-counter/
├── manifest.json       # Chrome Extension Manifest V3 config
├── content.js          # Content script — injected into LinkedIn pages
├── styles.css          # Injected styles for badge + floating widget
├── popup.html          # Extension popup UI
├── popup.js            # Popup logic & stats display
├── icons/
│   ├── icon16.png      # Toolbar icon
│   ├── icon48.png      # Extension management icon
│   └── icon128.png     # Chrome Web Store icon
└── README.md
```

---

## 🛠 Tech Stack

- **Vanilla JavaScript** — zero dependencies, lightweight & fast
- **Chrome Extension Manifest V3** — latest extension architecture
- **MutationObserver API** — real-time DOM tracking as posts load
- **CSS Animations** — smooth pulse effects and slide-in transitions
- **SPA-aware Navigation** — watches for URL changes in LinkedIn's single-page app

---

## 🧠 How It Works

1. **Content Script** (`content.js`) runs on all `linkedin.com` pages
2. Detects when you're on an **activity/posts** page via URL matching
3. Uses `.feed-shared-update-v2` selector to find post cards in the DOM
4. **Filters out nested reposts** (embedded shares inside other cards)
5. **MutationObserver** watches for new posts as you scroll
6. Updates the **tab badge**, **floating widget**, and **popup** in real-time
7. **Follower count** is scoped to your profile card in the left rail — not sidebar suggestions

---

## 💡 Good to Know

- The count reflects posts **currently loaded in the DOM** — keep scrolling to load all posts
- LinkedIn is a **Single Page App (SPA)**, so the extension watches for client-side navigation
- Works on `linkedin.com/in/[username]/recent-activity/` pages
- The floating widget is **draggable** — move it anywhere you like

---

## 🤝 Contributing

Found a bug or have a feature idea? Feel free to [open an issue](https://github.com/Jasnoor-13/linkedin-post-counter/issues) or submit a pull request!

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<p align="center">
  Made with 💙 by <a href="https://github.com/Jasnoor-13">Jasnoor Kaur</a><br/>
  <em>Because LinkedIn really should have built this themselves</em> 😏
</p>
