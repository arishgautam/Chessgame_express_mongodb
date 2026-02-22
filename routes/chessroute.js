const express = require("express");
const router = express.Router();
const { renderHome,handlePlayChess, handleSpectator } = require("../controllers/chesscontroller");

router.get("/", renderHome);
router.get("/play",handlePlayChess)
router.get("/spectate", handleSpectator); 

module.exports = router;
