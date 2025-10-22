#!/usr/bin/env node

import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import chalk from 'chalk';
import ora from 'ora';

// Format date as YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Get date range (today to +7 days)
function getDateRange() {
  const today = new Date();
  const endDate = new Date();
  endDate.setDate(today.getDate() + 7);

  return {
    from: formatDate(today),
    to: formatDate(endDate),
  };
}

// Fetch delegations from the website
async function fetchDelegations(dateFrom, dateTo, spinner) {
  const url = `https://www.uhrs.family/delegiranjeostalo?datumod=${dateFrom}&datumdo=${dateTo}&rid=0`;

  spinner.text = 'Connecting to UHRS website...';

  try {
    const response = await fetch(url);
    spinner.text = 'Downloading delegation data...';
    const html = await response.text();
    spinner.text = 'Parsing HTML content...';
    return html;
  } catch (error) {
    spinner.fail(chalk.red('Failed to fetch data'));
    console.error(chalk.red('Error:'), error.message);
    process.exit(1);
  }
}

// Parse HTML and extract delegation information
function parseDelegations(html, debug = false) {
  const $ = cheerio.load(html);
  const delegations = [];

  // Find all date/venue headers (they have id like gvCustomers1_lblKoloNested_X)
  $('span[id*="lblKoloNested"]').each((i, headerSpan) => {
    const headerText = $(headerSpan).text().trim();
    if (debug) console.log('Header found:', headerText);

    // Parse the header (format: "DD.MM.YYYY.: LOCATION, VENUE: COMPETITION")
    const headerMatch = headerText.match(
      /^(\d{2}\.\d{2}\.\d{4})\.?:\s*(.+?):\s*(.+)/
    );
    if (!headerMatch) return;

    const currentDate = headerMatch[1];
    const currentVenue = headerMatch[2].trim();
    const competitionInfo = headerMatch[3].trim(); // e.g., "1. HRL U11 - muški - 4. kolo - RK Tenja"

    // Extract age group and gender (e.g., "U11 - muški" or "U14 - žene")
    const ageGroupMatch = competitionInfo.match(/(U\d+)\s*-\s*(muški|žene)/i);
    const ageGroup = ageGroupMatch
      ? `${ageGroupMatch[1]} - ${ageGroupMatch[2]}`
      : '';

    // Extract league/competition name (e.g., "1. HRL")
    const leagueMatch = competitionInfo.match(/^([^U]+)/);
    const league = leagueMatch ? leagueMatch[1].trim() : '';

    if (debug)
      console.log(
        'Parsed - Date:',
        currentDate,
        'Venue:',
        currentVenue,
        'Competition:',
        competitionInfo
      );

    // Extract the index number from the header span ID (e.g., gvCustomers1_lblKoloNested_11 -> 11)
    const headerId = $(headerSpan).attr('id');
    const headerIndex = headerId.match(/_(\d+)$/)?.[1];

    if (!headerIndex) return;

    // Find the corresponding matches container (gvOrders1_X)
    const matchesContainer = $(
      `table[id="gvCustomers1_gvOrders1_${headerIndex}"]`
    );

    if (!matchesContainer.length) {
      if (debug)
        console.log('No matches container found for index', headerIndex);
      return;
    }

    // Find all match entries within this container
    matchesContainer
      .find('span[id*="lblUtakmicaDektop"]')
      .each((j, matchSpan) => {
        const matchText = $(matchSpan).text().trim();

        // Parse match (format: "HH:MM: Team1 - Team2")
        const matchPattern = /^(\d{2}:\d{2}):\s*(.+?)\s*-\s*(.+)$/;
        const matchMatch = matchText.match(matchPattern);

        if (!matchMatch) return;

        const time = matchMatch[1];
        const homeTeam = matchMatch[2].trim();
        const awayTeam = matchMatch[3].trim();

        // Extract the match index from the span ID
        const matchId = $(matchSpan).attr('id');
        const matchIndex = matchId.match(/_(\d+)$/)?.[1];

        // Find referee and delegate info for this match
        const ref1Span = $(
          `#gvCustomers1_gvOrders1_${headerIndex}_lblSudacA_${matchIndex}`
        );
        const ref2Span = $(
          `#gvCustomers1_gvOrders1_${headerIndex}_lblSudacB_${matchIndex}`
        );
        const delegateSpan = $(
          `#gvCustomers1_gvOrders1_${headerIndex}_lblDelegat_${matchIndex}`
        );

        const ref1 = ref1Span.text().replace('Suci:', '').trim();
        const ref2 = ref2Span.text().replace('-', '').trim();
        const delegate = delegateSpan.text().replace('Delegat:', '').trim();

        const matchInfo = {
          date: currentDate,
          venue: currentVenue,
          time: time,
          homeTeam: homeTeam,
          awayTeam: awayTeam,
          referees: [],
          delegate: delegate,
          ageGroup: ageGroup,
          league: league,
          competitionInfo: competitionInfo,
        };

        if (ref1 && ref1 !== '-') matchInfo.referees.push(ref1);
        if (ref2 && ref2 !== '-') matchInfo.referees.push(ref2);

        delegations.push(matchInfo);

        if (debug) {
          console.log('Match found:', matchInfo);
        }
      });
  });

  return delegations;
}

// Normalize Croatian characters for flexible matching
function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize('NFD') // Decompose combined characters
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/đ/g, 'd') // Handle Croatian đ specifically
    .replace(/Đ/g, 'd');
}

// Search for a specific name in delegations
function findMyDelegations(delegations, searchName) {
  const normalizedSearch = normalizeText(searchName);

  const myDelegations = delegations.filter((d) => {
    const allNames = [...d.referees, d.delegate].join(' ');
    const normalizedNames = normalizeText(allNames);
    return normalizedNames.includes(normalizedSearch);
  });

  return myDelegations;
}

// Group matches by tournament (date + venue + competition)
function groupByTournament(delegations) {
  const tournaments = {};

  delegations.forEach((match) => {
    // Create a unique key for each tournament
    const key = `${match.date}|${match.venue}|${match.competitionInfo}`;

    if (!tournaments[key]) {
      tournaments[key] = {
        date: match.date,
        venue: match.venue,
        ageGroup: match.ageGroup,
        league: match.league,
        competitionInfo: match.competitionInfo,
        matches: [],
      };
    }

    tournaments[key].matches.push(match);
  });

  // Convert to array and sort by date
  return Object.values(tournaments).sort((a, b) => {
    // Convert DD.MM.YYYY to comparable format
    const dateA = a.date.split('.').reverse().join('');
    const dateB = b.date.split('.').reverse().join('');
    return dateA.localeCompare(dateB);
  });
}

// Display delegation information with colors and formatting
function displayDelegations(delegations, searchName) {
  console.log(); // Empty line after spinner

  if (delegations.length === 0) {
    console.log(
      chalk.yellow('⚠️  No delegations found for') +
        chalk.bold.yellow(` "${searchName}" `) +
        chalk.yellow('in the next 7 days.')
    );
    console.log(
      chalk.dim('   Try checking again later or verify your name spelling.')
    );
    return;
  }

  // Group matches by tournament
  const tournaments = groupByTournament(delegations);
  const totalMatches = delegations.length;

  // Header
  console.log(
    chalk.bold.green('✓ Found ') +
      chalk.bold.white(totalMatches) +
      chalk.bold.green(` match${totalMatches > 1 ? 'es' : ''} in `) +
      chalk.bold.white(tournaments.length) +
      chalk.bold.green(` tournament${tournaments.length > 1 ? 's' : ''} for `) +
      chalk.bold.cyan(`"${searchName}"`)
  );
  console.log(chalk.dim('═'.repeat(80)));
  console.log();

  // Display each tournament
  tournaments.forEach((tournament, tournamentIndex) => {
    // Tournament header with colored background
    console.log(
      chalk.bgMagenta.white.bold(` 🏆 TOURNAMENT ${tournamentIndex + 1} `)
    );
    console.log();

    // Tournament details
    console.log(
      chalk.yellow('  📅 Date:       ') + chalk.white.bold(tournament.date)
    );
    console.log(
      chalk.yellow('  📍 Venue:      ') + chalk.white(tournament.venue)
    );
    console.log(
      chalk.yellow('  🎯 Age Group:  ') + chalk.white.bold(tournament.ageGroup)
    );
    console.log(
      chalk.yellow('  🏅 League:     ') + chalk.dim(tournament.league)
    );
    console.log(chalk.dim('  ' + '┈'.repeat(76)));
    console.log();

    // Display matches in this tournament
    tournament.matches.forEach((match, matchIndex) => {
      // Match header
      console.log(
        chalk.bgCyan.black.bold(
          ` ⏱️  ${match.time} - Match ${matchIndex + 1}/${
            tournament.matches.length
          } `
        )
      );
      console.log();

      // Match details
      console.log(
        chalk.cyan('    🤾 ') +
          chalk.white.bold(match.homeTeam) +
          chalk.dim(' vs ') +
          chalk.white.bold(match.awayTeam)
      );
      console.log();

      // Referees - highlight the search name
      console.log(chalk.magenta('    👨‍⚖️ Referees:'));
      match.referees.forEach((ref) => {
        const isYou = normalizeText(ref).includes(normalizeText(searchName));
        if (isYou) {
          console.log(
            chalk.magenta('       ') +
              chalk.bold.green('→ ' + ref) +
              chalk.green(' (You!)')
          );
        } else {
          console.log(chalk.magenta('       ') + chalk.white(ref));
        }
      });

      // Delegate - also highlight if it's you
      const isDelegateYou = normalizeText(match.delegate).includes(
        normalizeText(searchName)
      );
      if (isDelegateYou) {
        console.log(
          chalk.blue('    👔 Delegate: ') +
            chalk.bold.green(match.delegate + ' (You!)')
        );
      } else {
        console.log(
          chalk.blue('    👔 Delegate: ') + chalk.white(match.delegate)
        );
      }

      // Match separator (not after last match)
      if (matchIndex < tournament.matches.length - 1) {
        console.log();
        console.log(chalk.dim('    ' + '·'.repeat(72)));
        console.log();
      }
    });

    // Tournament separator
    console.log();
    console.log(chalk.dim('─'.repeat(80)));
    console.log();
  });

  // Summary footer
  console.log(
    chalk.green.bold('🎯 Good luck with your ') +
      chalk.white.bold(`${totalMatches} match${totalMatches > 1 ? 'es' : ''}`) +
      chalk.green.bold('!')
  );
  console.log();
}

// Main function
async function main() {
  const args = process.argv.slice(2);

  // Welcome banner
  console.log();
  console.log(
    chalk.bold.cyan('╔═══════════════════════════════════════════════════╗')
  );
  console.log(
    chalk.bold.cyan('║') +
      chalk.bold.white('   🤾  HANDBALL REFEREE DELEGATIONS CHECKER  🤾   ') +
      chalk.bold.cyan(' ║')
  );
  console.log(
    chalk.bold.cyan('╚═══════════════════════════════════════════════════╝')
  );
  console.log();

  if (args.length === 0) {
    console.log(chalk.red('❌ Error: No name provided'));
    console.log();
    console.log(
      chalk.yellow('Usage:') +
        chalk.white(' node index.js ') +
        chalk.cyan('<your-name>')
    );
    console.log(
      chalk.yellow('Example:') +
        chalk.white(' node index.js ') +
        chalk.green('"John Doe"')
    );
    console.log();
    process.exit(1);
  }

  // Enable debug mode if --debug flag is passed
  const debug = args.includes('--debug');
  const nameArgs = args.filter((arg) => arg !== '--debug');
  const searchName = nameArgs.join(' ');

  const { from, to } = getDateRange();

  // Show search parameters
  console.log(
    chalk.dim('  🔍 Searching for:  ') + chalk.bold.white(searchName)
  );
  console.log(
    chalk.dim('  📆 Date range:     ') + chalk.white(`${from} → ${to}`)
  );
  console.log();

  // Create spinner
  const spinner = ora({
    text: 'Initializing...',
    color: 'cyan',
    spinner: 'dots12',
  }).start();

  const html = await fetchDelegations(from, to, spinner);

  // Save HTML for debugging if requested
  if (debug) {
    spinner.text = 'Saving debug HTML...';
    const fs = await import('fs');
    fs.writeFileSync('debug.html', html);
  }

  spinner.text = 'Analyzing delegations...';
  const allDelegations = parseDelegations(html, debug);

  spinner.text = 'Filtering your matches...';
  const myDelegations = findMyDelegations(allDelegations, searchName);

  // Stop spinner with success
  spinner.succeed(chalk.green('Data fetched successfully!'));

  displayDelegations(myDelegations, searchName);
}

main();
