const URL = require('../models/url.js');


const handleRedirect = async (req, res) => {
    try {
        // read the short code from the route path.
        const {shortCode} = req.params
        
        // load the saved link for this short code.
        const urlEntry = await URL.findOne({shortCode})
        if (!urlEntry){
            return res.status(404).send("URL NOT FOUND!")
        }

        // block access after the expiry time.
        if (urlEntry.expiresAt && new Date() > urlEntry.expiresAt){
            return res.status(410).send("LINK HAS EXPIRED")
        }

        // block access after max click limit is reached.
        if (urlEntry.maxClicks && urlEntry.clickCount >= urlEntry.maxClicks){
            return res.status(410).send("MAXIMUM CLICKS REACHED")
        }

        // default destination is the original long url.
        let dest = urlEntry.longUrl
        if (urlEntry.geoRules && urlEntry.geoRules.has(req.userCountry)){
            // if a country override exists, redirect to that location instead.
            dest = urlEntry.geoRules.get(req.userCountry)
        }

        // store each successful redirect so click limits can be enforced.
        urlEntry.clickCount += 1
        await urlEntry.save()

        const io = req.app.get('socketio')
        if (io) {
            io.emit('url-click', {
                shortCode: urlEntry.shortCode,
                destination: dest,
                country: req.userCountry || 'unknown',
                clickCount: urlEntry.clickCount,
                clickedAt: new Date().toISOString()
            })
        }

        // send http redirect response to the chosen destination.
        return res.redirect(dest)

    } catch (error) {

        console.error(error)
        res.status(500).send('SERVER ERROR')
    }
};

module.exports = { handleRedirect };
