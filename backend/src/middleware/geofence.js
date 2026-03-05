const geoip = require('geoip-lite')


const geofence = (req, res, next) => {
    const forwarded = req.headers['x-forwarded-for']
    const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded || req.connection.remoteAddress || '')
        .split(',')[0]
        .trim()

    // detect country from client ip when possible.
    const geo = geoip.lookup(ip);

    req.userCountry = geo? geo.country : 'Unknown'

    // continue request flow after country is attached to req.
    next();
};

module.exports = geofence;
