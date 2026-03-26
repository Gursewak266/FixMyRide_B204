require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const crypto = require('crypto'); // Simple ID generation if needed without paypal sdk

const seedDB = require('./seed');
const Service = require('./models/Service');
const Order = require('./models/Order');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");
        seedDB(); // Seed the 25 sample data if DB is empty
    })
    .catch(err => console.error("MongoDB Connection Error:", err));

// --- RESTful APIs ---

// 1. Get all services (with optional search)
app.get('/api/services', async (req, res) => {
    try {
        const query = {};
        if (req.query.search) {
            query.name = { $regex: req.query.search, $options: 'i' };
        }
        const services = await Service.find(query).sort({createdAt: -1});
        res.json(services);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch services" });
    }
});

// 2. Get single service by ID
app.get('/api/services/:id', async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) return res.status(404).json({ error: "Service not found" });
        res.json(service);
    } catch (error) {
        res.status(500).json({ error: "Invalid ID or failed to fetch service" });
    }
});

// 3. Add a new service
app.post('/api/services', async (req, res) => {
    try {
        const { name, description, price, image, category } = req.body;
        const newService = new Service({ name, description, price, image, category });
        await newService.save();
        res.status(201).json(newService);
    } catch (error) {
        res.status(400).json({ error: "Failed to add service", details: error.message });
    }
});

// 4. Update a service
app.put('/api/services/:id', async (req, res) => {
    try {
        const { name, description, price, image, category } = req.body;
        const updatedService = await Service.findByIdAndUpdate(
            req.params.id,
            { name, description, price, image, category },
            { new: true, runValidators: true }
        );
        if (!updatedService) return res.status(404).json({ error: "Service not found" });
        res.json(updatedService);
    } catch (error) {
        res.status(400).json({ error: "Failed to update service", details: error.message });
    }
});

// PayPal Config using Native fetch to avoid legacy SDK issues
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID;
const PAYPAL_SECRET = process.env.PAYPAL_SECRET;
const base = process.env.PAYPAL_BASE_URL || "https://api-m.sandbox.paypal.com";

// Endpoint to get PayPal Client ID for frontend
app.get('/api/config/paypal-client-id', (req, res) => {
    if (!PAYPAL_CLIENT_ID) {
        console.error('PAYPAL_CLIENT_ID is not set in environment variables');
        return res.status(500).json({ 
            error: 'PayPal Client ID not configured', 
            clientId: null 
        });
    }
    console.log('PayPal Client ID endpoint called');
    res.json({ clientId: PAYPAL_CLIENT_ID });
});

// Debug endpoint to check server status
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok',
        paypalConfigured: !!PAYPAL_CLIENT_ID,
        timestamp: new Date().toISOString()
    });
});

async function generateAccessToken() {
    const auth = Buffer.from(PAYPAL_CLIENT_ID + ":" + PAYPAL_SECRET).toString("base64");
    const response = await fetch(`${base}/v1/oauth2/token`, {
        method: "POST",
        body: "grant_type=client_credentials",
        headers: {
            Authorization: `Basic ${auth}`,
        },
    });
    const data = await response.json();
    return data.access_token;
}

// 4. Create PayPal Order
app.post('/api/orders/create-paypal-order', async (req, res) => {
    try {
        const { cart } = req.body; // cart is an array of items {service_id, name, price, quantity}
        
        // Calculate total amount from server to prevent frontend tampering
        let total = 0;
        const validItems = [];
        
        for (let item of cart) {
            const service = await Service.findById(item.service_id);
            if (service) {
                const itemTotal = service.price * item.quantity;
                total += itemTotal;
                validItems.push({
                    service_id: service._id,
                    name: service.name,
                    price: service.price,
                    quantity: item.quantity
                });
            }
        }
        
        if (total === 0) {
            return res.status(400).json({error: "Cart is empty or invalid"});
        }

        const accessToken = await generateAccessToken();
        const response = await fetch(`${base}/v2/checkout/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
                intent: "CAPTURE",
                purchase_units: [
                    {
                        amount: {
                            currency_code: "USD",
                            value: total.toFixed(2),
                        },
                    },
                ],
            }),
        });
        
        const orderData = await response.json();
        
        // Create pending order in Database
        const pendingOrder = new Order({
            items: validItems,
            total_amount: total,
            paypal_order_id: orderData.id,
            status: 'CREATED'
        });
        await pendingOrder.save();
        
        res.json({ id: orderData.id });
    } catch (error) {
        console.error("PayPal Create Order Error:", error);
        res.status(500).json({ error: "Failed to create order" });
    }
});

// 5. Capture PayPal Order
app.post('/api/orders/capture-paypal-order', async (req, res) => {
    try {
        const { orderID } = req.body;
        const accessToken = await generateAccessToken();
        const response = await fetch(`${base}/v2/checkout/orders/${orderID}/capture`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
        });
        
        const captureData = await response.json();
        
        if (captureData.status === "COMPLETED") {
            // Update order in our DB
            const dbOrder = await Order.findOneAndUpdate(
                { paypal_order_id: orderID },
                { status: 'COMPLETED' },
                { new: true }
            );
            res.json({ success: true, captureData, dbOrder });
        } else {
            await Order.findOneAndUpdate({ paypal_order_id: orderID }, { status: 'FAILED' });
            res.json({ success: false, captureData });
        }
    } catch (error) {
        console.error("PayPal Capture Order Error:", error);
        res.status(500).json({ error: "Failed to capture order" });
    }
});

// 6. Get Orders History
app.get('/api/orders', async (req, res) => {
    try {
        // In a real app we would filter by user email or ID. For now we will return all recent COMPLETED orders.
        const orders = await Order.find({status: 'COMPLETED'}).sort({createdAt: -1});
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch orders" });
    }
});

// Fallback to index.html for frontend routing or just serve 404
app.use((req, res, next) => {
    const file = path.join(__dirname, 'public', req.path);
    if (!file.includes('.')) {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    } else {
        res.status(404).send('Not found');
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
