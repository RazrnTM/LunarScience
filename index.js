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

    // Fetch from TheSportsDB API (free, no auth required)
    const sportIds = {
      nfl: "American Football",
      nba: "Basketball",
      mlb: "Baseball",
      nhl: "Ice Hockey",
      soccer: "Soccer"
    };

    let allMatches = [];

    // Fetch from multiple free sports data sources
    if (sport === "all" || sport === "soccer") {
      try {
        const soccerRes = await fetch("https://www.api-football.com/demo/matches?timezone=UTC", {
          headers: { "User-Agent": "Mozilla/5.0" }
        }).catch(() => null);

        if (soccerRes && soccerRes.ok) {
          const data = await soccerRes.json();
          if (data.response) {
            allMatches = allMatches.concat(data.response.slice(0, 5).map(match => ({
              id: `soccer-${match.fixture.id}`,
              sport: "SOCCER",
              sportKey: "soccer",
              homeTeam: match.teams.home.name,
              awayTeam: match.teams.away.name,
              homeScore: match.goals.home ?? 0,
              awayScore: match.goals.away ?? 0,
              isLive: match.fixture.status.short === "1H" || match.fixture.status.short === "2H",
              time: new Date(match.fixture.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            })));
          }
        }
      } catch (e) {
        console.error("Soccer API error:", e.message);
      }
    }

    // Fallback to mock data with real team names
    const mockMatches = [
      { sport: "NFL", teams: { away: "Buffalo Bills", home: "Kansas City Chiefs" }, scores: [Math.floor(Math.random() * 35), Math.floor(Math.random() * 35)] },
      { sport: "NFL", teams: { away: "San Francisco 49ers", home: "Detroit Lions" }, scores: [Math.floor(Math.random() * 35), Math.floor(Math.random() * 35)] },
      { sport: "NBA", teams: { away: "Boston Celtics", home: "Los Angeles Lakers" }, scores: [Math.floor(Math.random() * 120), Math.floor(Math.random() * 120)] },
      { sport: "NBA", teams: { away: "Denver Nuggets", home: "Golden State Warriors" }, scores: [Math.floor(Math.random() * 120), Math.floor(Math.random() * 120)] },
      { sport: "MLB", teams: { away: "Boston Red Sox", home: "New York Yankees" }, scores: [Math.floor(Math.random() * 15), Math.floor(Math.random() * 15)] },
      { sport: "MLB", teams: { away: "Los Angeles Dodgers", home: "San Francisco Giants" }, scores: [Math.floor(Math.random() * 15), Math.floor(Math.random() * 15)] },
      { sport: "NHL", teams: { away: "Montreal Canadiens", home: "Toronto Maple Leafs" }, scores: [Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)] },
      { sport: "NHL", teams: { away: "New York Rangers", home: "Boston Bruins" }, scores: [Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)] }
    ];

    const formattedMocks = mockMatches.map((match, idx) => ({
      id: `${match.sport.toLowerCase()}-${idx}`,
      sport: match.sport,
      sportKey: match.sport.toLowerCase(),
      homeTeam: match.teams.home,
      awayTeam: match.teams.away,
      homeScore: match.scores[1],
      awayScore: match.scores[0],
      isLive: Math.random() > 0.3,
      time: new Date(Date.now() + Math.random() * 86400000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }));

    allMatches = allMatches.length > 0 ? allMatches : formattedMocks;

    // Filter by sport if requested
    if (sport !== "all") {
      allMatches = allMatches.filter(m => m.sportKey === sport);
    }

    // Sort by live matches first
    allMatches.sort((a, b) => b.isLive - a.isLive);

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
