const express = require('express')
const router = express.Router()
const geoFence =  require('../middleware/geofence')
const { handleRedirect } = require('../controllers/redirectController')
const { createShortUrl } = require('../controllers/shortenController')

// applying geofence middleware 
router.get('/:shortCode', geoFence, handleRedirect) // when a GET request is made to the root URL followed by any shortCode (e.g., "/3Xp"), the geofence middleware will be executed first to determine the user's country based on their IP address, and then the handleRedirect controller function will be called to process the redirect logic based on the shortCode and the user's country.
router.post('/api/shorten', createShortUrl) // when a POST request is made to "/api/shorten", the createShortUrl controller function will be called to handle the logic for creating a new shortened URL based on the long URL and any additional parameters provided in the request body. This endpoint is used for generating new short URLs that can later be accessed through the GET route defined above.

module.exports = router