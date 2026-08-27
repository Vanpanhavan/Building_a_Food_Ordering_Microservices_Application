// ============================================
// ORDER MICROSERVICE
// ============================================
const express = require('express');
const http = require('http');
const app = express();

const PORT = 5001;

// Config for Payment and Notification services (called by /order)
const PAYMENT_SERVICE = { host: 'localhost', port: 5002, path: '/paymentprocess' };
const NOTIFICATION_SERVICE = { host: 'localhost', port: 5003, path: '/sendnotification' };

app.use(express.json());

// Dummy in-memory orders store
let orders = [];
let idCounter = 1;

// -----------------------------------------------
// Helper: POST JSON to another service using the
// built-in http module, returns a Promise with
// the parsed JSON response.
// -----------------------------------------------
function postJson(options, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);

    const req = http.request(
      {
        host: options.host,
        port: options.port,
        path: options.path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data)
        }
      },
      (res) => {
        let responseBody = '';
        res.on('data', (chunk) => (responseBody += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(responseBody));
          } catch (err) {
            reject(new Error('Invalid JSON response from ' + options.path));
          }
        });
      }
    );

    req.on('error', (err) => reject(err));
    req.write(data);
    req.end();
  });
}

// -----------------------------------------------
// API: Add Order
// Method: POST
// Body: { "item": "Pepperoni Pizza" }
// -----------------------------------------------
app.post('/addorder', (req, res) => {
  console.log('addorder API called', req.body);

  const newOrder = {
    id: idCounter++,
    item: req.body.item
  };
  orders.push(newOrder);

  res.status(201).json({
    message: 'addorder API called successfully',
    order: newOrder
  });
});

// -----------------------------------------------
// API: View Order
// Method: GET
// -----------------------------------------------
app.get('/vieworder', (req, res) => {
  console.log('vieworder API called');
  res.status(200).json({
    message: 'vieworder API called successfully',
    data: orders
  });
});

// -----------------------------------------------
// API: Cancel Order
// Method: DELETE
// Just pass the id in the URL, e.g.
// DELETE /cancelorder/1  (no body needed)
// -----------------------------------------------
app.delete('/cancelorder/:id', (req, res) => {
  const id = req.params.id;
  console.log('cancelorder API called', id);

  const orderIndex = orders.findIndex((o) => o.id == id);

  if (orderIndex === -1) {
    return res.status(404).json({ message: `Order ${id} not found` });
  }

  const [removedOrder] = orders.splice(orderIndex, 1);

  res.status(200).json({
    message: 'cancelorder API called successfully',
    order: removedOrder
  });
});

// -----------------------------------------------
// API: Complete Order
// Method: GET
// No input needed - uses whatever orders are
// currently stored (added via /addorder) as the
// data. This is the "glue" endpoint - it drives
// the full flow itself:
//   1. Sends the stored orders to Payment Service (/paymentprocess)
//   2. Sends the payment results to Notification
//      Service (/sendnotification)
//   3. Returns everything together
// -----------------------------------------------
app.get('/order', async (req, res) => {
  console.log('order API called. Current orders:', orders);

  if (orders.length === 0) {
    return res.status(400).json({
      message: 'No orders to process. Add an order first via /addorder.'
    });
  }

  try {
    // Step 1: Call Payment Service with the stored orders
    const paymentResponse = await postJson(PAYMENT_SERVICE, orders);
    console.log('Payment response:', paymentResponse);

    // Step 2: Call Notification Service with the payment results
    const notificationResponse = await postJson(NOTIFICATION_SERVICE, paymentResponse.data);
    console.log('Notification response:', notificationResponse);

    // Step 3: Return the combined result
    res.status(200).json({
      message: 'order API called successfully',
      payment: paymentResponse,
      notification: notificationResponse
    });
  } catch (error) {
    console.error('Error completing order:', error.message);
    res.status(500).json({
      message: 'Error completing order',
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Order Service running on http://localhost:${PORT}`);
});

