const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema({
    longUrl: String,      // The destination (e.g., https://google.com)
    shortCode: String,    // The Base62 slug (e.g., "3Xp")
  
  // RESUME FEATURE: Self-Destruct
    expiresAt: Date,      // Null if it never expires
    maxClicks: Number,    // Optional: Delete after X clicks
    clickCount: Number,   // To track against maxClicks
  
  // RESUME FEATURE: Geofencing (Optional destination mapping)
    geoRules: {           // Example: { "US": "us-site.com", "IN": "in-site.com" }
        type: Map,
        of: String
    }, 
}, {timestamps: true}); // Automatically adds createdAt and updatedAt fields

urlSchema.index({ shortCode: 1 }, { unique: true }); // Ensure shortCode is unique
// shortCode is indexed for fast lookups

module.exports = mongoose.model('Url', urlSchema);