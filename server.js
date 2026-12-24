const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const app = express();
const admin = require("firebase-admin"); // Import firebase-admin

const port = 3000; // Or any port you prefer
// Initialize Firebase Admin SDK using the existing Firebase project
const serviceAccount = require("./qrnotifyAccount.json"); // Replace with your actual path
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

app.use(cors());
app.use(bodyParser.json());

app.post("/send-notification", (req, res) => {
  const { message, data } = req.body;

  if (message) {
    console.log("Notification message:", message);

    // Construct the notification payload using the new `send()` method
    const notificationMessage = {
      notification: {
        title: "QR Code Scanned",
        body: `QR code data: ${data}`,
      },
      topic: "door_notification", // Topic for sending notifications to all users
    };

    // Use the `send` method to send the notification
    admin
      .messaging()
      .send(notificationMessage)
      .then((response) => {
        console.log("Notification sent successfully:", response);
        res
          .status(200)
          .send({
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