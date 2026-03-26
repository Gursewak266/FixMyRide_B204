const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    service_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        default: 1
    }
});

const orderSchema = new mongoose.Schema({
    items: [orderItemSchema],
    total_amount: {
        type: Number,
        required: true
    },
    paypal_order_id: {
        type: String,
        required: true,
        unique: true
    },
    status: {
        type: String,
        enum: ['CREATED', 'COMPLETED', 'FAILED', 'CANCELLED'],
        default: 'CREATED'
    },
    customer_email: {
        type: String,
        required: false // For guest checkout we might skip or require
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
