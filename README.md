# AmIDelegated 🤾

**Never miss a handball delegation again!**

`amidelegated` is a command-line tool that automatically checks the UHRS handball delegation website and tells you if you're assigned to any matches in the next 7 days. Simple, fast, and beautiful.

---

## 📋 Table of Contents

- [What does this do?](#what-does-this-do)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [How to Use](#how-to-use)
- [Features](#features)
- [Troubleshooting](#troubleshooting)
- [Uninstalling](#uninstalling)

---

## 🤔 What does this do?

As a handball referee, you need to regularly check the UHRS website (https://www.uhrs.family/delegiranjeostalo) to see if you've been delegated to any matches. This tool automates that process!

**Instead of:**
1. Opening your browser
2. Going to the UHRS website
3. Scrolling through dozens of matches
4. Searching for your name manually

**Just type:**
```bash
amidelegated "Your Name"
```

The tool will instantly show you:
- All matches where you're assigned as a referee
- Tournament details (date, venue, age group)
- Match times and teams
- Delegate information
- Everything organized and color-coded for easy reading

---

## ✅ Prerequisites

Before you can use this tool, you need to have **Node.js** installed on your computer.

### Check if you have Node.js

Open your terminal (Command Prompt on Windows, Terminal on Mac/Linux) and type:

```bash
node --version
```

If you see a version number (like `v18.0.0` or higher), you're good to go! Skip to [Installation](#installation).

### Installing Node.js (if you don't have it)

1. Go to https://nodejs.org/
2. Download the **LTS (Long Term Support)** version
3. Run the installer and follow the instructions
4. Restart your terminal/command prompt
5. Verify installation by running `node --version` again

---

## 📦 Installation

### Step 1: Download or Clone this Repository

**Option A: Download ZIP**
1. Click the green "Code" button at the top of this page
2. Click "Download ZIP"
3. Extract the ZIP file to a folder (e.g., `Documents/amidelegated`)

**Option B: Clone with Git (if you have it)**
```bash
git clone <repository-url>
cd delegationsCLI
```

### Step 2: Install Dependencies

Open your terminal and navigate to the folder where you extracted/cloned the project:

```bash
cd /path/to/delegationsCLI
```

Then run:

```bash
npm install
```

This will download all the required packages (cheerio, chalk, ora, node-fetch).

### Step 3: Install Globally

To make the `amidelegated` command available from anywhere on your computer, run:

```bash
npm link
```

That's it! You're ready to use the tool.

---

## 🚀 How to Use

### Basic Usage

Open your terminal **anywhere** on your system and type:

```bash
amidelegated "Your Full Name"
```

**Important:** Use the **exact same name** that appears on the UHRS website. For example:
- If your name appears as "Luka VUK" on the website, use: `amidelegated "Luka VUK"`
- If it's "Luka Vuk", use: `amidelegated "Luka Vuk"`
- The tool is case-insensitive, so "luka vuk" will also work

### What You'll See

After running the command, you'll see:

1. **Welcome Banner** - Confirms the tool is running
2. **Search Info** - Shows your name and date range (today + 7 days)
3. **Loading Spinner** - Indicates progress while fetching data
4. **Results** - Your delegations organized by tournament, showing:
   - 📅 Date
   - 📍 Venue
   - 🎯 Age Group (U11, U14, etc.)
   - 🏅 League (1. HRL, 2. HRL, etc.)
   - ⏱️ Match times
   - 🤾 Team matchups
   - 👨‍⚖️ Referees (your name highlighted in green)
   - 👔 Delegate name

### Example Output

```
╔═══════════════════════════════════════════════════╗
║   🤾  HANDBALL REFEREE DELEGATIONS CHECKER  🤾    ║
╚═══════════════════════════════════════════════════╝

  🔍 Searching for:  Luka Vuk
  📆 Date range:     2025-10-22 → 2025-10-29

✓ Found 4 matches in 1 tournament for "Luka Vuk"
════════════════════════════════════════════════════════════════════════════════

 🏆 TOURNAMENT 1

  📅 Date:       25.10.2025
  📍 Venue:      TENJA, SD OŠ TENJA
  🎯 Age Group:  U11 - muški
  🏅 League:     1. HRL
  ┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

 ⏱️  10:00 - Match 1/4

    🤾 RK Osijek vs RK Tenja

    👨‍⚖️ Referees:
       → Luka VUK (You!)
    👔 Delegate: Slobodan BOŽANOVIĆ

────────────────────────────────────────────────────────────────────────────────

🎯 Good luck with your 4 matches!
```

### No Delegations Found

If you're not assigned to any matches in the next 7 days, you'll see:

```
⚠️  No delegations found for "Your Name" in the next 7 days.
   Try checking again later or verify your name spelling.
```

---

## ✨ Features

- 🎯 **Smart Tournament Grouping** - Matches are automatically organized by tournament (date + venue + competition), so you can easily see all your matches at one location
- 📅 **Automatic Date Range** - Always checks the next 7 days from today
- 🏅 **Age Group Display** - Shows the competition level (U11, U14, etc.) and gender category (muški/žene)
- 🎨 **Beautiful CLI** - Colorful, emoji-rich interface that's easy to read
- ⚡ **Fast & Efficient** - Results in seconds
- ✨ **Name Highlighting** - Your name appears in bright green so you can't miss it
- 🔍 **Smart Search** - Case-insensitive search finds your name regardless of capitalization
- 🌐 **Always Up-to-Date** - Fetches live data from the UHRS website every time you run it

---

## 🔧 Troubleshooting

### "command not found: amidelegated"

**Solution:** You need to run `npm link` in the project directory first.

```bash
cd /path/to/delegationsCLI
npm link
```

If that doesn't work, try:
```bash
npm unlink -g amidelegated
npm link
```

### "Error fetching data"

**Possible causes:**
1. **No internet connection** - Make sure you're connected to the internet
2. **UHRS website is down** - Try accessing https://www.uhrs.family/delegiranjeostalo in your browser
3. **Firewall blocking the request** - Check your firewall settings

### "No delegations found" (but you know you have matches)

**Check:**
1. **Name spelling** - Make sure you're using the exact name as it appears on the UHRS website
2. **Date range** - The tool only checks the next 7 days. If your match is further away, it won't appear
3. **Website updated** - Try running the command again, as the data is fetched fresh each time

### Colors not showing properly

If you see weird characters instead of colors:
- Make sure you're using a modern terminal (Windows Terminal, iTerm2, etc.)
- On Windows, use PowerShell or Windows Terminal instead of old Command Prompt

---

## 🗑️ Uninstalling

If you want to remove the tool:

```bash
npm unlink -g amidelegated
```

Then delete the project folder.

---

## 📊 Data Source

This tool scrapes delegation data from the official UHRS website:
**https://www.uhrs.family/delegiranjeostalo**

The tool does not store any data. It fetches fresh information every time you run it.

---

## 👨‍💻 Support

If you encounter any issues or have questions:
1. Double-check the [Troubleshooting](#troubleshooting) section
2. Make sure you followed all installation steps
3. Verify your Node.js version is up to date

---

## 🎉 Happy Refereeing!

Now you'll never miss a delegation. Just run `amidelegated "Your Name"` whenever you want to check your schedule!

**Pro tip:** Run this command every morning to stay updated on your upcoming matches. 🤾
