const express = require('express')
const mongoose = require('mongoose')
const http = require('http')
const { Server } = require('socket.io')
const routes = require('./routes')
require('dotenv').config()

const app = express()
const server = http.createServer(app)

const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:3000'

const io = new Server(server, {
    cors: { origin: frontendOrigin }
})

// parse json bodies so req.body works for api requests.
app.use(express.json())

// trust first proxy so req.ip and req.protocol work behind reverse proxies.
app.set('trust proxy', 1)

// allow browser requests from frontend during local development.
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', frontendOrigin)
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept')
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204)
    }
    next()
})

// expose the socket server so other files can emit realtime events.
app.set('socketio', io)

// stop the process if database connection fails on startup.
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => {
        console.error('MongoDB connection failed:', err)
        process.exit(1)
    })

app.use('/', routes)

// log simple socket connect and disconnect events for debugging.
io.on('connection', (socket) => {
    console.log('A user connected')
    socket.on('disconnect', () => {
        console.log('A user disconnected')
    })
})

const PORT = process.env.PORT || 5000
server.listen(PORT, () => {
    console.log('Server running on a PORT ' + PORT)
})
