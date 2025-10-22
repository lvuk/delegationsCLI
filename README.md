# Handball Delegations Checker

A CLI tool to check if you're delegated as a handball referee in upcoming matches.

## Installation

```bash
npm install
```

## Usage

Run the script with your name as an argument:

```bash
node index.js "Your Name"
```

The tool will:
- Fetch delegations from today to 7 days ahead
- Search for your name in referee and delegate listings
- Display all matches where you're assigned

## Example

```bash
node index.js "Luka Vuk"
```

## Features

- Automatically calculates date range (today + 7 days)
- Searches both referee (Suci) and delegate (Delegat) fields
- Case-insensitive search
- Displays match details: date, time, teams, referees, and delegate

## Data Source

Scrapes delegation data from: https://www.uhrs.family/delegiranjeostalo
