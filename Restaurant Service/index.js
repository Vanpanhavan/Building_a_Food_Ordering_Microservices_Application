const express = require('express');
const app = express();
app.get('/viewallrestaurant', (req, res) => {
    res.send('Welcome Restaurant. Here you can view any food you want.');
});
app.get('/searchrestaurant', (req, res) => {
    res.send('Please search any food you want.');
});
app.listen(5000, () => {
    console.log("Express server Start at port 5000");
});