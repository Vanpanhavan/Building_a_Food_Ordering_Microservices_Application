// ============================================
// PAYMENT MICROSERVICE
// ============================================
const express = require('express');
const app = express();

const PORT = 5002;

app.use(express.json());

// -----------------------------------------------
// API: Process Payment
// Method: POST
// Body: an array of orders, e.g.
// [
//   { "id": 1, "item": "Pizza" },
//   { "id": 4, "item": "Prohok" }
// ]
// Simulates payment for each order in the array
// and responds with the results.
// -----------------------------------------------
app.post('/paymentprocess', (req, res) => {
  const orders = req.body;
  console.log('paymentprocess API called', orders);

  if (!Array.isArray(orders)) {
    return res.status(400).json({
      message: 'Request body must be an array of orders, e.g. [{ "id": 1, "item": "Pizza" }]'
    });
  }

  const results = orders.map((order) => {
    // Simulate payment processing (randomly succeed or fail)
    const isSuccess = Math.random() >= 0.5;
    return {
      id: order.id,
      item: order.item,
      status: isSuccess ? 'Success' : 'Failure'
    };
  });

  console.log('Payment results:', results);

  res.status(200).json({
    message: 'Paymentprocess API called successfully: Here are your order:',
    data: results
  });
});

app.listen(PORT, () => {
  console.log(`Payment Service running on http://localhost:${PORT}`);
});