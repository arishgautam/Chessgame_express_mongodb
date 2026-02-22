async function  renderHome  (req, res)  {
    res.render("home", { title: "Chess Game" });
};

async function handlePlayChess(req,res) {
    res.render("index")
}

async function handleSpectator(req, res) {
    res.render("index");
}

module .exports = {
    renderHome,
    handlePlayChess,
    handleSpectator,
}