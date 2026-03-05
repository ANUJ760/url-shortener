const express = require('express')
const mongoose = require('mongoose')
const http = require('http')
const { server } = require('./socket') // import the server instance from the socket.js file, which is responsible for handling WebSocket connections and real-time communication with clients.
const routes = require('./routes')
require('dotenv').config() // load environment variables from the .env file into process.env, allowing us to access configuration values like the MongoDB connection string and server port using process.env.VARIABLE_NAME.

const app = express()
const server = http.createServer(app) // create an HTTP server using the Express app, which will allow us to handle incoming HTTP requests and also integrate with the WebSocket server for real-time communication.

const io = new Server(server, {
    cors: {origin:"*"}
}) // create a new instance of the Socket.IO server, passing the HTTP server as an argument to enable WebSocket functionality. The CORS configuration allows requests from any origin, which is useful for development and testing purposes.

// middleware
app.use(express.json()) // to parse incoming json bodies from post requests

// socket io instance is made available to the entire app through app.set, allowing us to access it in other parts of the application (like controllers) using req.app.get('socketio') to emit events or send messages to connected clients in response to certain actions (e.g., when a URL is accessed or created).
app.set('socketio', io);

// connecting db
mongoose.connect(process.env.MONGO_URI).then(() => console.log("Connected")).catch((err) => console.log(err))

// routing
app.use('/', routes)

// socket.io connection handling
io.on('connection', (socket) => {
    console.log('A user connected')
})

const PORT = process.env.PORT || 5000; // we use 5000 as the default port if the PORT environment variable is not set, which allows us to run the server on a specific port defined in the .env file or fallback to 5000 for local development and testing.
server.listen(PORT, () => {
    console.log('Server running on a PORT ' + PORT)
})