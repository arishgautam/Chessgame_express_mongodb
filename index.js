require('dotenv').config();
const express = require("express");

const http = require("http");
const socket = require("socket.io");
const path = require("path");
const cors = require("cors");
const connectDB = require('./config/db')
const chessSocketHandler = require("./socket/chesssocket");
const chessRoutes = require("./routes/chessroute");
const userRoute = require("./routes/user");
// const { customLogger } = require('./middleware/morganLogger')
const { httpLogger, socketLogger } = require('./middleware/advanceLogger');

const globalErrorHandler = require('./utils/errorHandler')
const AppError = require('./utils/AppError')

const cookieParser = require("cookie-parser");
const { chechForAuthenticationCookie } = require("./middleware/authentication");

const app = express();
const server = http.createServer(app);
const io = socket(server);

// Middleware to handle CORS
app.use(
    cors({
        origin: "*",
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

// Connect Database
connectDB();

// VIEW ENGINE
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

//MIDDLEWARE 
// app.use(customLogger);

// Express middleware for HTTP logging
app.use(httpLogger);


app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());
app.use(chechForAuthenticationCookie("token"));

//make user avialiable
app.use((req, res, next) => {
    res.locals.user = req.user;
    next();
});

// ROUTES 
app.use("/home", (req, res) => {
    res.json({message: "Welcome to the Chess Game API"})
});
app.use("/", chessRoutes);
app.use("/user", userRoute);

// 404 handler for unhandled routes
app.all(/.*/, (req, res, next) => {
    next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404))
})

// GLOBAL ERROR HANDLER (last middleware) 
app.use(globalErrorHandler)

//  SOCKET.IO 
io.on("connection", (socket) => chessSocketHandler(socket, io));
// Socket.IO logging
socketLogger(io);

//Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`  Server running at:  http://localhost:${PORT}`))
