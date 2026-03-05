// create a short link record from user input and return the final short url.

const UrlModel = require('../models/url')
const { encode } = require('../services/encoder')

const createShortUrl = async (req, res) => {
    try {
        const { longUrl, expiresAt, maxClicks, geoRules } = req.body

        if (!longUrl) {
            return res.status(400).json({ error: 'longUrl is required' })
        }

        let normalizedLongUrl
        try {
            normalizedLongUrl = new globalThis.URL(longUrl).toString()
        } catch (error) {
            return res.status(400).json({ error: 'longUrl must be a valid URL' })
        }

        if (maxClicks != null && (!Number.isInteger(maxClicks) || maxClicks <= 0)) {
            return res.status(400).json({ error: 'maxClicks must be a positive integer' })
        }

        const urlEntry = new UrlModel({
            longUrl: normalizedLongUrl,
            expiresAt: expiresAt ? new Date(expiresAt) : null,
            maxClicks: maxClicks || null,
            geoRules,
            clickCount: 0
        })

        if (expiresAt && Number.isNaN(urlEntry.expiresAt.getTime())) {
            return res.status(400).json({ error: 'expiresAt must be a valid date' })
        }

        // mix time and random digits so parallel requests rarely collide.
        let shortCode
        for (let attempt = 0; attempt < 5; attempt++) {
            const candidate = encode(Date.now() * 1000 + Math.floor(Math.random() * 1000))
            const exists = await UrlModel.exists({ shortCode: candidate })
            if (!exists) {
                shortCode = candidate
                break
            }
        }

        if (!shortCode) {
            return res.status(500).json({ error: 'Could not generate a unique short code' })
        }

        urlEntry.shortCode = shortCode
        await urlEntry.save()

        res.status(201).json({
            message: 'Short URL created successfully',
            shortUrl: `${req.protocol}://${req.get('host')}/${urlEntry.shortCode}`,
            shortCode: urlEntry.shortCode
        })


    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Failed to create short URL' })
    }
}

module.exports = { createShortUrl }
