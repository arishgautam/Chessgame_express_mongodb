const morgan = require("morgan");
const moment = require("moment");

// ANSI color codes for HTTP status and Socket events
const colors = {
  reset: "\x1b[0m",
  info: "\x1b[36m", // 3xx / info
  success: "\x1b[32m", // 2xx
  warn: "\x1b[33m", // 5xx / warnings
  error: "\x1b[31m", // 4xx / errors
  debug: "\x1b[35m", // 1xx / debug
  socket: "\x1b[34m", // Socket events
};

// --------------------
// HTTP Logger (Morgan)
// --------------------
const httpLogger = (req, res, next) => {
  const customFormat = (tokens, req, res) => {
    const status = parseInt(tokens.status(req, res));
    const statusColor =
      colors[
        `${
          Math.floor(status / 100) === 2
            ? "success"
            : Math.floor(status / 100) === 3
              ? "info"
              : Math.floor(status / 100) === 4
                ? "error"
                : Math.floor(status / 100) === 5
                  ? "warn"
                  : "debug"
        }`
      ] || colors.reset;

    const fullUrl = `${req.protocol}://${req.headers.host}${req.originalUrl}`;
    const timestamp = moment().format("YYYY-MM-DD HH:mm:ss");
    const clientIp = req.ip || req.connection.remoteAddress || "unknown";
    const requestSize = req.headers["content-length"] || "0";
    const responseSize = res.getHeader("Content-Length") || "0";
    const statusMessage = res.statusMessage || "";

    return `${statusColor}[${timestamp}] ${clientIp} ${tokens.method(req, res)} ${fullUrl} - ${tokens.status(req, res)} : ${statusMessage} ${tokens["response-time"](req, res)}ms${colors.reset} - Req: ${requestSize}B, Res: ${responseSize}B`;
  };

  morgan(customFormat)(req, res, next);
};

// --------------------
// Socket.IO Logger
// --------------------
const socketLogger = (io) => {
  io.on("connection", (socket) => {
    const ip = socket.handshake.address;
    const timestamp = moment().format("YYYY-MM-DD HH:mm:ss");
    console.log(
      `${colors.socket}[${timestamp}] Socket connected: ${socket.id} from ${ip}${colors.reset}`,
    );

    // Log every event received
    socket.onAny((event, ...args) => {
      console.log(
        `${colors.socket}[${timestamp}] Socket event: ${event} from ${socket.id} - Data: ${JSON.stringify(args)}${colors.reset}`,
      );
    });

    socket.on("disconnect", (reason) => {
      const t = moment().format("YYYY-MM-DD HH:mm:ss");
      console.log(
        `${colors.socket}[${t}] Socket disconnected: ${socket.id} from ${ip} - Reason: ${reason}${colors.reset}`,
      );
    });
  });
};

module.exports = { httpLogger, socketLogger };
