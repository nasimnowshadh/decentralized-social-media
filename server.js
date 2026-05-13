const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const Blockchain = require("./blockchain");

const app = express();
const PORT = 5000;
const SECRET = "mysecretkey";

app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));

const socialChain = new Blockchain();
const users = [];

/* 🔐 REGISTER */
app.post("/register", async (req, res) => {
    const { username, password } = req.body;

    const existingUser = users.find(u => u.username === username);
    if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    users.push({ username, password: hashedPassword });

    res.json({ message: "User registered successfully" });
});

/* 🔐 LOGIN */
app.post("/login", async (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(401).json({ message: "Invalid username" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign({ username }, SECRET, { expiresIn: "1h" });

    res.json({ token });
});

/* 📝 ADD POST (WITH IMAGE) */
app.post("/post", (req, res) => {
    const { user, content, image } = req.body;

    if (!user || !content) {
        return res.status(400).json({ message: "Missing data" });
    }

    socialChain.addBlock({
        user,
        content,
        image   // ✅ store image
    });

    res.json({ message: "Post added successfully" });
});

/* 📥 GET POSTS */
app.get("/posts", (req, res) => {
    res.json(socialChain.chain);
});

/* 👍 LIKE POST */
app.post("/like", (req, res) => {
    const { index } = req.body;

    if (socialChain.chain[index]) {
        socialChain.chain[index].likes++;
        return res.json({ message: "Post liked" });
    }

    res.status(404).json({ message: "Post not found" });
});

/* 🗑️ DELETE POST */
app.post("/delete", (req, res) => {
    const { index } = req.body;

    if (socialChain.chain[index]) {
        socialChain.chain[index].data.content = "[Deleted]";
        socialChain.chain[index].data.image = ""; // remove image also
        return res.json({ message: "Post deleted" });
    }

    res.status(404).json({ message: "Post not found" });
});

/* 🚀 START SERVER */
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});