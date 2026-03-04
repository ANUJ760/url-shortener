// purpose of this controller:
// it is to handle the logic for creating a shortened URL. 
// When a user submits a long URL to be shortened, 
// this controller will receive the request, 
// validate the input, 
// generate a unique short code using the encoder service, 
// save the mapping of the short code to the original long URL in the database, 
// and return the shortened URL to the user.

const URL = require('../models/url')
const { encode } = require('../services/encoder')

const createShortUrl = async (req, res) => {
    try {
        const {longUrl, expiresAt, maxClicks, geoRules} = req.body;

        // create a new URL entry in the database with the provided longUrl and other optional parameters
        const urlEntry = new URL({
            longUrl,
            expiresAt: expiresAt ? new Date(expiresAt) : null, // convert expiresAt to a Date object if provided, otherwise set it to null
            maxClicks: maxClicks || null, // set maxClicks to the provided value or null if not provided
            geoRules,
            clickCount: 0 // initialize clickCount to 0
            
        });

        // generate a unique short code using the encoder service, passing the MongoDB document ID of the newly created URL entry as the input to the encoder function. This will create a short code that is unique to this URL entry.
        const timestamp = Date.now()
        urlEntry.shortCode = encode(timestamp) // we can use the timestamp as the input to the encoder function to generate a unique short code based on the current time. This ensures that each short code is unique and can be easily generated without needing to check for duplicates in the database.
        await urlEntry.save() // save the URL entry to the database, which will persist the mapping of the short code to the original long URL along with any additional metadata (like expiration time, max clicks, geofencing rules, etc.)

        res.status(201).json({
            message: "Short URL created successfully",
            shortUrl: `${req.protocol}://${req.get('host')}/${urlEntry.shortCode}`, // construct the full shortened URL using the request's protocol and host, combined with the generated short code. This is the URL that will be returned to the user for accessing the original long URL through the redirection logic.
            shortCode: urlEntry.shortCode
        });


    }catch (error) {
        console.error(error)
        res.status(500).json({error: "Failed to create short URL"})
    }
};

module.exports = { createShortUrl };
