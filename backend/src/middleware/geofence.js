const geoip = require('geoip-lite')


const geofence = (req, res, next) => {
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress // Get the geolocation data based on the IP address, '||' means if req headers['x-forwaded-for'] is not available, use req.connection.remoteAddress which is the IP address of the client making the request.
    const geo = geoip.lookup(ip); // Look up the geolocation data for the IP address using the geoip-lite library. This will return an object containing information about the country, region, city, etc.

    req.userCountry = geo? geo.country : 'Unknown'

    next(); // Call the next middleware function in the stack. This allows the request to continue processing after the geofence middleware has added the userCountry property to the request object.
};

module.exports = geofence;