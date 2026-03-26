const mongoose = require('mongoose');
const Service = require('./models/Service');

const dummyServices = [
    { name: "Basic Car Wash", description: "Exterior wash and dry, tire cleaning, and window wiping.", price: 20, image: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Washing" },
    { name: "Premium Detail", description: "Full interior and exterior detailing including wax and polish.", price: 150, image: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Washing" },
    { name: "Standard Oil Change", description: "Replace old oil with conventional oil and install new oil filter.", price: 40, image: "https://images.unsplash.com/photo-1627885449272-b5eab9b518bb?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Maintenance" },
    { name: "Synthetic Oil Change", description: "High-performance synthetic oil replacement for better engine life.", price: 75, image: "https://images.unsplash.com/photo-1494905998402-395d579af36f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Maintenance" },
    { name: "Comprehensive Engine Check", description: "Complete diagnostic check to find any underlying engine issues.", price: 60, image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Diagnostics" },
    { name: "Brake Pad Replacement", description: "Replace worn brake pads on the front or rear axle.", price: 120, image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Repairs" },
    { name: "Tire Rotation", description: "Rotate tires to ensure even wear and longevity.", price: 25, image: "https://images.unsplash.com/photo-1578330364350-09756b19af24?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Maintenance" },
    { name: "Single Tire Replacement", description: "Replace a single damaged or worn-out tire.", price: 100, image: "https://images.unsplash.com/photo-1605810730818-7b3b4f9116c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Repairs" },
    { name: "Complete Set Tire Replacement", description: "Mount and balance 4 brand new high-quality tires.", price: 380, image: "https://images.unsplash.com/photo-1596756611326-9f796245d8b8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Repairs" },
    { name: "Full Car Service (Minor)", description: "Oil and filter change, fluid top-up, and basic safety inspection.", price: 110, image: "https://images.unsplash.com/photo-1563216834-3118cfbf6034?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Full Service" },
    { name: "Full Car Service (Major)", description: "Comprehensive service including spark plugs, air filters, and all fluids.", price: 250, image: "https://images.unsplash.com/photo-1503376714041-01f70f61286c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Full Service" },
    { name: "Battery Replacement", description: "Install a new high-capacity battery with warranty.", price: 130, image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Repairs" },
    { name: "Air Conditioning Recharge", description: "Refill refrigerant and inspect A/C system for leaks.", price: 80, image: "https://images.unsplash.com/photo-1493238792000-811c7fae129f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Comfort" },
    { name: "Wheel Alignment", description: "Precision computer alignment for better handling.", price: 90, image: "https://images.unsplash.com/photo-1616423640778-28d1b53229bd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Maintenance" },
    { name: "Wiper Blade Replacement", description: "Install high-quality silicone wiper blades, pair.", price: 30, image: "https://images.unsplash.com/photo-1510419266710-dca018c1ee32?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Maintenance" },
    { name: "Headlight Restoration", description: "Clean and polish cloudy headlights to restore brightness.", price: 45, image: "https://images.unsplash.com/photo-1485291571150-772bcfc10da5?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Cosmetic" },
    { name: "Paint Scratch Repair", description: "Professionally buff out light surface scratches.", price: 75, image: "https://images.unsplash.com/photo-1549420718-d069bfaae67b?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Cosmetic" },
    { name: "Transmission Fluid Flush", description: "Drain old transmission fluid and replace with new.", price: 140, image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Maintenance" },
    { name: "Spark Plug Replacement", description: "Replace all engine spark plugs for better fuel efficiency.", price: 85, image: "https://images.unsplash.com/photo-1608240428585-780cbad241ae?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Repairs" },
    { name: "Suspension Check", description: "Inspect shocks, struts, and mounts for excessive wear.", price: 50, image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Diagnostics" },
    { name: "Exhaust System Repair", description: "Patch minor leaks or replace broken exhaust hangers.", price: 115, image: "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Repairs" },
    { name: "Ceramic Coating", description: "Apply advanced ceramic layer to protect car paint.", price: 400, image: "https://images.unsplash.com/photo-1502877338535-766e1452684a?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Cosmetic" },
    { name: "Pre-Purchase Inspection", description: "Comprehensive check before buying a used car.", price: 120, image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Diagnostics" },
    { name: "Radiator Flush", description: "Clean out cooling system and add fresh antifreeze.", price: 95, image: "https://images.unsplash.com/photo-1532454523826-663f769d0cba?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Maintenance" },
    { name: "Emergency Roadside Assist", description: "Call-out fee for jump start, lockout, or flat tire assistance.", price: 65, image: "https://images.unsplash.com/photo-1621213324623-1ce8290f671c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80", category: "Emergency" }
];

async function seedDB() {
    try {
        const count = await Service.countDocuments();
        if (count === 0) {
            console.log("Seeding database with 25 services...");
            await Service.insertMany(dummyServices);
            console.log("Database seeded successfully.");
        } else {
            console.log(`Database already has ${count} services. Skipping seed.`);
        }
    } catch (error) {
        console.error("Error seeding database:", error);
    }
}

module.exports = seedDB;
