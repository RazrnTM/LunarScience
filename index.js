import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createBareServer } from "@nebula-services/bare-server-node";
import chalk from "chalk";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import basicAuth from "express-basic-auth";
import mime from "mime";
import fetch from "node-fetch";
// import { setupMasqr } from "./Masqr.js";
import config from "./config.js";

console.log(chalk.yellow("🚀 Starting server..."));

const __dirname = process.cwd();
const server = http.createServer();
const app = express();
const bareServer = createBareServer("/ca/");
const PORT = process.env.PORT || 8080;
const cache = new Map();
const CACHE_TTL = 30 * 24 * 60 * 60 * 1000; // Cache for 30 Days

if (config.challenge !== false) {
  console.log(chalk.green("🔒 Password protection is enabled! Listing logins below"));
  // biome-ignore lint: idk
  Object.entries(config.users).forEach(([username, password]) => {
    console.log(chalk.blue(`Username: ${username}, Password: ${password}`));
  });
  app.use(basicAuth({ users: config.users, challenge: true }));
}

app.get("/e/*", async (req, res, next) => {
  try {
    if (cache.has(req.path)) {
      const { data, contentType, timestamp } = cache.get(req.path);
      if (Date.now() - timestamp > CACHE_TTL) {
        cache.delete(req.path);
      } else {
        res.writeHead(200, { "Content-Type": contentType });
        return res.end(data);
      }
    }

    const baseUrls = {
      "/e/1/": "https://raw.githubusercontent.com/qrs/x/fixy/",
      "/e/2/": "https://raw.githubusercontent.com/3v1/V5-Assets/main/",
      "/e/3/": "https://raw.githubusercontent.com/3v1/V5-Retro/master/",
    };

    let reqTarget;
    for (const [prefix, baseUrl] of Object.entries(baseUrls)) {
      if (req.path.startsWith(prefix)) {
        reqTarget = baseUrl + req.path.slice(prefix.length);
        break;
      }
    }

    if (!reqTarget) {
      return next();
    }

    const asset = await fetch(reqTarget);
    if (!asset.ok) {
      return next();
    }

    const data = Buffer.from(await asset.arrayBuffer());
    const ext = path.extname(reqTarget);
    const no = [".unityweb"];
    const contentType = no.includes(ext) ? "application/octet-stream" : mime.getType(ext);

    cache.set(req.path, { data, contentType, timestamp: Date.now() });
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  } catch (error) {
    console.error("Error fetching asset:", error);
    res.setHeader("Content-Type", "text/html");
    res.status(500).send("Error fetching the asset");
  }
});

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* if (process.env.MASQR === "true") {
  console.log(chalk.green("Masqr is enabled"));
  setupMasqr(app);
} */

app.use(express.static(path.join(__dirname, "static")));
app.use("/ca", cors({ origin: true }));

// Sports API Endpoint
app.get("/api/matches", async (req, res) => {
  try {
    const sport = req.query.sport || "all";
    const sortBy = req.query.sort || "status"; // status, date, team

    // Helper to create date with specific time
    const createDate = (daysOffset, hours, minutes) => {
      const date = new Date();
      date.setDate(date.getDate() + daysOffset);
      date.setHours(hours, minutes, 0, 0);
      return date;
    };

    let allMatches = [];

    // Comprehensive mock data with realistic dates
    const mockMatches = [
      // PAST GAMES (2-3 days ago) - FINAL
      { sport: "NFL", teams: { away: "Buffalo Bills", home: "Kansas City Chiefs" }, scores: [24, 27], status: "Final", date: createDate(-3, 20, 0) },
      { sport: "NFL", teams: { away: "Denver Broncos", home: "Las Vegas Raiders" }, scores: [16, 20], status: "Final", date: createDate(-2, 19, 30) },
      { sport: "NBA", teams: { away: "Boston Celtics", home: "Los Angeles Lakers" }, scores: [112, 115], status: "Final", date: createDate(-3, 19, 30) },
      { sport: "NBA", teams: { away: "Denver Nuggets", home: "Golden State Warriors" }, scores: [108, 111], status: "Final", date: createDate(-2, 20, 0) },
      { sport: "MLB", teams: { away: "New York Yankees", home: "Boston Red Sox" }, scores: [6, 8], status: "Final", date: createDate(-3, 19, 0) },
      { sport: "NHL", teams: { away: "Montreal Canadiens", home: "Toronto Maple Leafs" }, scores: [3, 4], status: "Final", date: createDate(-2, 19, 30) },
      { sport: "SOCCER", teams: { away: "Manchester United", home: "Liverpool" }, scores: [2, 1], status: "Final", date: createDate(-3, 15, 0) },

      // TODAY - LIVE GAMES
      { sport: "NFL", teams: { away: "Philadelphia Eagles", home: "Dallas Cowboys" }, scores: [19, 21], status: "Live", date: createDate(0, 13, 30) },
      { sport: "NFL", teams: { away: "Baltimore Ravens", home: "Houston Texans" }, scores: [14, 17], status: "Live", date: createDate(0, 16, 0) },
      { sport: "NBA", teams: { away: "Miami Heat", home: "New York Knicks" }, scores: [98, 105], status: "Live", date: createDate(0, 19, 0) },
      { sport: "NBA", teams: { away: "Chicago Bulls", home: "Phoenix Suns" }, scores: [102, 109], status: "Live", date: createDate(0, 21, 30) },
      { sport: "MLB", teams: { away: "Houston Astros", home: "Texas Rangers" }, scores: [3, 7], status: "Live", date: createDate(0, 13, 0) },
      { sport: "MLB", teams: { away: "Chicago Cubs", home: "St. Louis Cardinals" }, scores: [2, 4], status: "Live", date: createDate(0, 15, 30) },
      { sport: "NHL", teams: { away: "Colorado Avalanche", home: "Vegas Golden Knights" }, scores: [2, 5], status: "Live", date: createDate(0, 18, 0) },
      { sport: "SOCCER", teams: { away: "Bayern Munich", home: "Borussia Dortmund" }, scores: [1, 1], status: "Live", date: createDate(0, 14, 0) },

      // UPCOMING GAMES (Tomorrow and beyond) - No scores
      { sport: "NFL", teams: { away: "San Francisco 49ers", home: "Detroit Lions" }, scores: [null, null], status: "Upcoming", date: createDate(1, 13, 0) },
      { sport: "NFL", teams: { away: "Green Bay Packers", home: "Minnesota Vikings" }, scores: [null, null], status: "Upcoming", date: createDate(1, 20, 0) },
      { sport: "NBA", teams: { away: "Milwaukee Bucks", home: "Los Angeles Clippers" }, scores: [null, null], status: "Upcoming", date: createDate(1, 19, 30) },
      { sport: "NBA", teams: { away: "Toronto Raptors", home: "Brooklyn Nets" }, scores: [null, null], status: "Upcoming", date: createDate(2, 20, 0) },
      { sport: "MLB", teams: { away: "Los Angeles Dodgers", home: "San Francisco Giants" }, scores: [null, null], status: "Upcoming", date: createDate(1, 12, 30) },
      { sport: "MLB", teams: { away: "Atlanta Braves", home: "Miami Marlins" }, scores: [null, null], status: "Upcoming", date: createDate(2, 13, 0) },
      { sport: "NHL", teams: { away: "New York Rangers", home: "Boston Bruins" }, scores: [null, null], status: "Upcoming", date: createDate(1, 19, 30) },
      { sport: "NHL", teams: { away: "Edmonton Oilers", home: "Calgary Flames" }, scores: [null, null], status: "Upcoming", date: createDate(2, 20, 0) },
      { sport: "SOCCER", teams: { away: "Real Madrid", home: "Barcelona" }, scores: [null, null], status: "Upcoming", date: createDate(1, 15, 30) },
      { sport: "SOCCER", teams: { away: "Paris SG", home: "Marseille" }, scores: [null, null], status: "Upcoming", date: createDate(2, 16, 0) }
    ];

    // Format matches with all required fields
    const formattedMatches = mockMatches.map((match, idx) => {
      const sportKey = match.sport.toLowerCase();
      const matchDate = match.date;
      const isLive = match.status === "Live";

      // For live matches, slightly vary the scores to simulate live updates
      let homeScore = match.scores[1];
      let awayScore = match.scores[0];

      if (isLive && homeScore !== null && awayScore !== null) {
        // Add 0-2 points randomly to simulate scoring during live games
        const scoreVariation = Math.floor(Math.random() * 3);
        if (scoreVariation === 1) homeScore += Math.floor(Math.random() * 2);
        if (scoreVariation === 2) awayScore += Math.floor(Math.random() * 2);
      }

      return {
        id: `${sportKey}-${idx}`,
        sport: match.sport,
        sportKey: sportKey,
        homeTeam: match.teams.home,
        awayTeam: match.teams.away,
        homeScore: homeScore,
        awayScore: awayScore,
        status: match.status,
        isLive: isLive,
        date: matchDate.toISOString(),
        time: matchDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        dateString: matchDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };
    });

    allMatches = formattedMatches;

    // Filter by sport if requested
    if (sport !== "all") {
      allMatches = allMatches.filter(m => m.sportKey === sport);
    }

    // Sort based on query parameter
    if (sortBy === "date") {
      allMatches.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortBy === "team") {
      allMatches.sort((a, b) => a.homeTeam.localeCompare(b.homeTeam));
    } else {
      // Default: sort by status (Live first), then by date
      allMatches.sort((a, b) => {
        if (a.isLive !== b.isLive) return b.isLive - a.isLive;
        return new Date(b.date) - new Date(a.date);
      });
    }

    res.json({
      success: true,
      data: allMatches,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Matches API error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch matches data",
      message: error.message
    });
  }
});

const routes = [
  { path: "/b", file: "apps.html" },
  { path: "/a", file: "games.html" },
  { path: "/play.html", file: "games.html" },
  { path: "/c", file: "settings.html" },
  { path: "/d", file: "tabs.html" },
  { path: "/m", file: "matches.html" },
  { path: "/", file: "index.html" },
];

// biome-ignore lint: idk
routes.forEach(route => {
  app.get(route.path, (_req, res) => {
    res.sendFile(path.join(__dirname, "static", route.file));
  });
});

app.use((req, res, next) => {
  res.status(404).sendFile(path.join(__dirname, "static", "404.html"));
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).sendFile(path.join(__dirname, "static", "404.html"));
});

server.on("request", (req, res) => {
  if (bareServer.shouldRoute(req)) {
    bareServer.routeRequest(req, res);
  } else {
    app(req, res);
  }
});

server.on("upgrade", (req, socket, head) => {
  if (bareServer.shouldRoute(req)) {
    bareServer.routeUpgrade(req, socket, head);
  } else {
    socket.end();
  }
});

server.on("listening", () => {
  console.log(chalk.green(`🌍 Server is running on http://localhost:${PORT}`));
});

server.listen({ port: PORT });
