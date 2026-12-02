const path = require("path");
const express = require("express");
const { sendToSupport } = require("./support");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(
  express.static(path.join(__dirname, "..", "public"), {
    extensions: ["html"],
  }),
);

app.post("/contact", (req, res) => {
  if ((req.body.website || "").trim() !== "") {
    console.log("[spam] Honeypot filled, submission dropped");
    return res.json({ ok: true }); // pretend it worked
  }

  const elapsed = Number(req.body.elapsedMs);
  if (!Number.isFinite(elapsed) || elapsed < 3000) {
    console.log(
      `[spam] Submitted too fast (${req.body.elapsedMs}ms), submission dropped`,
    );
    return res.json({ ok: true }); // same fake success as the honeypot
  }

  const name = (req.body.name || "").trim();
  const email = (req.body.email || "").trim();
  const message = (req.body.message || "").trim();

  if (!name || !email || !message) {
    return res
      .status(400)
      .json({
        ok: false,
        error: "Please fill in your name, email and message.",
      });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
