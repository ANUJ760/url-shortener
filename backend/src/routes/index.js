const express = require('express')
const router = express.Router()
const geoFence =  require('../middleware/geofence')
const { handleRedirect } = require('../controllers/redirectController')
const { createShortUrl } = require('../controllers/shortenController')

// run geofence first, then resolve short code and redirect.
router.get('/:shortCode', geoFence, handleRedirect)

// create a new short link from the posted long url data.
router.post('/api/shorten', createShortUrl)

module.exports = router
