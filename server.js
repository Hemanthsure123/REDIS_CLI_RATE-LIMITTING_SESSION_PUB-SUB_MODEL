const express = require('express')
const dotenv = require('dotenv')
const connectDB = require('./config/db')
const rateLimitter=require('./middleware/rateLimitter')

dotenv.config()
connectDB()

const app = express()
app.use(express.json())
app.use(rateLimitter)

app.use('/api/books', require('./routes/bookRoutes'))

app.get('/', (req, res) => {
    res.json({ message: 'Book Store API is running' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})