const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema({
    longUrl: String,      // destination url to open after redirect.
    shortCode: String,    // short slug used in the public route.
  
  // self destruct controls.
    expiresAt: Date,      // null means no time based expiry.
    maxClicks: Number,    // optional max allowed redirects.
    clickCount: Number,   // running counter for redirects.
  
  // optional country specific redirect targets.
    geoRules: {           // example: { "us": "https://site.com/us" }
        type: Map,
        of: String
    }, 
}, {timestamps: true}); // adds createdat and updatedat automatically.

urlSchema.index({ shortCode: 1 }, { unique: true }); // prevent duplicate short codes.
// this index also speeds up redirect lookup by short code.

module.exports = mongoose.model('Url', urlSchema);
