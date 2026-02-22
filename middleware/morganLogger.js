const express = require('express');
const morgan = require('morgan');
const moment = require('moment');

const app = express();

app.set("trust proxy", "loopback, linklocal, uniquelocal");


// Define ANSI color codes for different status ranges
const statusColors = {
    1: '\x1b[35m', // Informational responses (1xx)
    2: '\x1b[32m', // Successful responses (2xx)
    3: '\x1b[36m', // Redirects (3xx)
    4: '\x1b[31m', // Client errors (4xx)
    5: '\x1b[33m', // Server errors (5xx)
};
const resetColor = '\x1b[0m';

const customLogger = (req, res, next) => {
    const customLogFormat = (tokens, req, res) => {
        const status = parseInt(tokens.status(req, res));

        const statusCodeRange = Math.floor(status / 100);
        const statusColor = statusColors[statusCodeRange] || resetColor;

        const fullUrl = `${req.protocol}://${req.headers.host}${req.originalUrl}`;

        const statusMessage = res.statusMessage || '';

        const timestamp = moment().format('YYYY-MM-DD HH:mm:ss');

        const requestSize = req.headers['content-length'] || '0';

        const responseSize = res.getHeader('Content-Length') || '0';

        const clientIp = req.ip || req.connection.remoteAddress || 'unknown';

        // const logEntry = `${statusColor} ${timestamp}${tokens.method(req, res)} ${fullUrl} - ${tokens.status(req, res)} : ${statusMessage} ${tokens['response-time'](req, res)}ms${resetColor}\nReq: ${requestSize} bytes, Res: ${responseSize} bytes`;

        const logEntry = `${statusColor} ${timestamp} ${clientIp} ${tokens.method(req, res)} ${fullUrl} - ${tokens.status(req, res)} : ${statusMessage} ${tokens['response-time'](req, res)}ms${resetColor} - Res: ${responseSize} Req: ${requestSize}`;

        return logEntry;
    };

    morgan(customLogFormat)(req, res, next);
};

module.exports = { customLogger };