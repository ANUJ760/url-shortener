const express = require('express')
const router = express.Router()
const geoFence =  require('../middleware/geofence')
const { handleRedirect } = require('../controllers/redirectController')

// applying geofence middleware 
router.get('/:shortCode', geoFence, handleRedirect) // when a GET request is made to the root URL followed by any shortCode (e.g., "/3Xp"), the geofence middleware will be executed first to determine the user's country based on their IP address, and then the handleRedirect controller function will be called to process the redirect logic based on the shortCode and the user's country.

module.exports = router