const URL = require('../models/url.js');
const {decode} = require('../services/encoder.js'); // we use {} because encoder.js exports multiple functions, and we only want the decode function here. (Named exports) 


const handleRedirect = async (req, res) => {
    try {
        const {shortCode} = req.params // extract the shortCode from the request parameters (e.g., "3Xp" from "/3Xp")
        
        // find the url in the db.
        const urlEntry = await URL.findOne({shortCode}) // look for a document in the url collection where the shortCode matches the one we extracted from the request parameters, this will return the corresponding url entry if it exists.
        if (!urlEntry){
            return res.status(404).send("URL NOT FOUND!")
        }

        // time based self destruct
        if (urlEntry.expiresAt && new Date() > urlEntry.expiresAt){
            return res.status(410).send("LINK HAS EXPIRED")
        }

        // click based self destruct
        if (urlEntry.maxClicks && urlEntry.clickCount >= urlEntry.maxClicks){
            return res.status(410).send("MAXIMUM CLICKS REACHED")
        }

        // geofencing
        let dest = urlEntry.longUrl // default destination is the longUrl stored in the database
        if (urlEntry.geoRules && urlEntry.geoRules.has(req.userCountry)){
            dest = urlEntry.geoRules.get(req.userCountry) // if there are geofencing rules and there is a rule for the user's country, we override the destination with the one specified in the geofencing rules for that country.
        }

        // update click count
        urlEntry.clickCount += 1
        await urlEntry.save() // save the updated click count back to the database

        // redirect to the destination URL
        return res.redirect(dest) // send a redirect response to the client, which will cause the client's browser to navigate to the destination URL.

    } catch (error) {

        console.error(error)
        res.status(500).send('SERVER ERROR')
    }
};

module.exports = { handleRedirect };