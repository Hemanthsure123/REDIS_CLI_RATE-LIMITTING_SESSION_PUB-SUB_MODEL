const express = require('express')
const router = express.Router()
const { getBooks, getBook, createBook, deleteBook } = require('../controllers/bookController')
const cacheMiddleware = require('../middleware/cache')

router.get('/', cacheMiddleware('books:all'), getBooks)
router.get('/:id', cacheMiddleware('book'), getBook)
router.post('/', createBook)
router.delete('/:id', deleteBook)

module.exports = router