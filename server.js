const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const crypto = require("crypto");
const { initializeApp, cert } = require("firebase-admin/app");
const { getMessaging } = require("firebase-admin/messaging");

const app = express();
const port = process.env.PORT || 3000;

// Secret shared between this server and the app. Never hardcode it or commit it.
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.error("Missing API_KEY environment variable. See README.md.");
  process.exit(1);
}

// Firebase service account key (kept out of git, see .gitignore)
const serviceAccount = require("./qrnotifyAccount.json");
initializeApp({
  credential: cert(serviceAccount),
});

app.use(cors());
app.use(bodyParser.json());

// Rejects any request that does not carry the right x-api-key header
function requireApiKey(req, res, next) {
  const provided = Buffer.from(req.get("x-api-key") || "");
  const expected = Buffer.from(API_KEY);
  const valid =
    provided.length === expected.length &&
    crypto.timingSafeEqual(provided, expected);

  if (!valid) {
    return res
      .status(401)
      .send({ status: "error", message: "Unauthorized" });
  }
  next();
}

app.post("/send-notification", requireApiKey, (req, res) => {
  const { message, data } = req.body;

  if (message) {
    console.log("Notification message:", message);

    const notificationMessage = {
      notification: {
        title: "QR Code Scanned",
        body: `QR code data: ${data}`,
      },
      topic: "door_notification", // Sends to every device subscribed to this topic
    };

    getMessaging()
      .send(notificationMessage)
      .then((response) => {
        console.log("Notification sent successfully:", response);
        res.status(200).send({
          status: "success",
          message: "Notification sent successfully",
        });
      })
      .catch((error) => {
        console.log("Error sending notification:", error);
        res
          .status(500)
          .send({ status: "error", message: "Failed to send notification" });
      });
  } else {
    res.status(400).send({ status: "error", message: "Message is required" });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});