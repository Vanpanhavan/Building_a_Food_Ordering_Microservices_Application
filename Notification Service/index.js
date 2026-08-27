// ============================================
// NOTIFICATION MICROSERVICE
// ============================================
const express = require('express');
const app = express();

const PORT = 5003;

app.use(express.json());

// -----------------------------------------------
// API: Send Notification
// Method: POST
// Body: an array of orders, e.g.
// [
//   { "id": 1, "item": "Pizza" },
//   { "id": 4, "item": "Prohok" }
// ]
// Confirms payment success and lists the items.
// -----------------------------------------------
app.post('/sendnotification', (req, res) => {
  const orders = req.body;
  console.log('sendnotification API called', orders);

  if (!Array.isArray(orders)) {
    return res.status(400).json({
      message: 'Request body must be an array of orders, e.g. [{ "id": 1, "item": "Pizza" }]'
    });
  }

  res.status(200).json({
    message: 'Notification has been sent. Here are your Order:',
    data: orders
  });
});

app.listen(PORT, () => {
  console.log(`Notification Service running on http://localhost:${PORT}`);
});