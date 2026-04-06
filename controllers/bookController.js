const Book = require('../models/Book')
const { redis, publisher } = require('../config/redis')

const TTL = parseInt(process.env.REDIS_TTL) || 3600

const getBooks = async (req, res) => {
    try {
        const books = await Book.find()
        await redis.setex(res.locals.cacheKey, TTL, JSON.stringify(books))
        res.status(200).json({ success: true, count: books.length, source: 'database', data: books })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

const getBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id)
        if (!book) return res.status(404).json({ success: false, message: 'Book not found' })
        await redis.setex(res.locals.cacheKey, TTL, JSON.stringify(book))
        res.status(200).json({ success: true, source: 'database', data: book })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

const createBook = async (req, res) => {
    try {
        const { title, author, price, genre } = req.body
        const book = await Book.create({ title, author, price, genre })

        await redis.del('books:all')

        await publisher.publish('book:events', JSON.stringify({
            type: 'book:created',
            data: { id: book._id, title: book.title }
        }))

        res.status(201).json({ success: true, data: book })
    } catch (error) {
        res.status(400).json({ success: false, message: error.message })
    }
}

const deleteBook = async (req, res) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id)
        if (!book) return res.status(404).json({ success: false, message: 'Book not found' })

        await redis.del('books:all')
        await redis.del(`book:${req.params.id}`)

        await publisher.publish('book:events', JSON.stringify({
            type: 'book:deleted',
            data: { id: req.params.id, title: book.title }
        }))

        res.status(200).json({ success: true, message: 'Book deleted' })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

module.exports = { getBooks, getBook, createBook, deleteBook }