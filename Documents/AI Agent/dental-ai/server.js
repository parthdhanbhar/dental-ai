const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

let appointments = [];

// CHECK AVAILABILITY
app.post("/check_availability", (req, res) => {
  const { date } = req.body;

  const allSlots = ["10:00", "11:00", "12:00", "4:00", "5:00"];

  const booked = appointments.filter(a => a.date === date);
  const available = allSlots.filter(
    slot => !booked.find(b => b.time === slot)
  );

  res.json({ available });
});

// BOOK APPOINTMENT
app.post("/book_appointment", (req, res) => {
  const { name, phone, date, time, issue } = req.body;

  appointments.push({ name, phone, date, time, issue });

  res.json({ message: "Appointment booked successfully" });
});

// CANCEL APPOINTMENT (24 hour rule)
app.post("/cancel_appointment", (req, res) => {
  const { phone, date, time } = req.body;

  const appointment = appointments.find(
    a => a.phone === phone && a.date === date && a.time === time
  );

  if (!appointment) {
    return res.json({ message: "Appointment not found" });
  }

  const now = new Date();
  const apptTime = new Date(`${date}T${time}`);

  const diffHours = (apptTime - now) / (1000 * 60 * 60);

  if (diffHours < 24) {
    return res.json({
      message: "Cannot cancel within 24 hours"
    });
  }

  appointments = appointments.filter(a => a !== appointment);

  res.json({ message: "Appointment cancelled" });
});

app.listen(3000, () => console.log("Server running on port 3000"));