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

// Sports API Endpoint - ESPN Live, Final, and Upcoming Data
app.get("/api/matches", async (req, res) => {
  try {
    const sport = req.query.sport || "all";
    const sortBy = req.query.sort || "status";

    let allMatches = [];

    // Fetch real games from ESPN for all sports (live, final, and upcoming)
    const espnSports = [
      { key: "nfl", sportId: "football/nfl" },
      { key: "nba", sportId: "basketball/nba" },
      { key: "mlb", sportId: "baseball/mlb" },
      { key: "nhl", sportId: "hockey/nhl" },
      { key: "soccer", sportId: "soccer/usa.1" }
    ];

    for (const espnSport of espnSports) {
      try {
        // Fetch scoreboard which includes live, final, and upcoming games
        const response = await fetch(`https://site.api.espn.com/v2/site/en/sports/${espnSport.sportId}/scoreboard`);

        if (response.ok) {
          const data = await response.json();

          if (data.events && Array.isArray(data.events)) {
            const events = data.events
              .filter(event => {
                // Filter to show only:
                // - Live games (In Progress)
                // - Final games (completed in last 24 hours)
                // - Upcoming games (scheduled for today or tomorrow)
                const eventDate = new Date(event.date);
                const now = new Date();
                const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
                const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

                const status = event.status?.type?.name || "Scheduled";
                const isLive = status === "In Progress";
                const isFinal = status === "Final" || status === "Final/OT" || status === "Final/2OT" || status === "Final/SO";
                const isUpcoming = status === "Scheduled";

                // Include if: live, or final within 24 hours, or upcoming within 24 hours
                if (isLive) return true;
                if (isFinal && eventDate >= dayAgo) return true;
                if (isUpcoming && eventDate <= tomorrow) return true;

                return false;
              })
              .map((event) => {
                const eventDate = new Date(event.date);
                const competitors = event.competitions[0]?.competitors || [];
                const homeTeam = competitors.find(c => c.homeAway === "home");
                const awayTeam = competitors.find(c => c.homeAway === "away");

                const homeScore = homeTeam?.score !== undefined ? parseInt(homeTeam.score) : null;
                const awayScore = awayTeam?.score !== undefined ? parseInt(awayTeam.score) : null;

                const status = event.status?.type?.name || "Scheduled";
                let matchStatus = "Upcoming";
                if (status === "In Progress") matchStatus = "Live";
                else if (status === "Final" || status === "Final/OT" || status === "Final/2OT" || status === "Final/SO") matchStatus = "Final";

                return {
                  id: `${espnSport.key}-${event.id}`,
                  sport: espnSport.key.toUpperCase(),
                  sportKey: espnSport.key,
                  homeTeam: homeTeam?.team?.name || "Unknown",
                  awayTeam: awayTeam?.team?.name || "Unknown",
                  homeScore: homeScore,
                  awayScore: awayScore,
                  status: matchStatus,
                  isLive: matchStatus === "Live",
                  date: eventDate.toISOString(),
                  time: eventDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                  dateString: eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                };
              });

            allMatches = allMatches.concat(events);
          }
        }
      } catch (error) {
        console.error(`Error fetching ${espnSport.key}:`, error.message);
      }
    }

    // Fallback: If ESPN API returns no games, return empty (don't use fake data)
    // This way users see "No games" which is accurate instead of incorrect info
    if (allMatches.length === 0) {
      console.warn("ESPN API returned no games - returning empty data for accuracy");
    }

    // Return all matches (live, final, upcoming) or empty if none
    if (allMatches.length === 0) {
      return res.json({
        success: true,
        data: [],
        message: "No games at the moment. Check back soon!",
        timestamp: new Date().toISOString()
      });
    }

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
