const Redis = require('ioredis')

const searchSubscriber = new Redis({
    host: '127.0.0.1',
    port: 6379
})

searchSubscriber.on('connect', () => {
    console.log('[Search Service] TCP socket opened to Redis')
})

searchSubscriber.subscribe('book:events', (err, count) => {
    if (err) {
        console.error('[Search Service] Failed to subscribe:', err)
        return
    }
    console.log(`[Search Service] Subscribed to ${count} channel(s). Waiting for events...`)
})

searchSubscriber.on('message', (channel, message) => {
    const event = JSON.parse(message)

    console.log(`\n[Search Service] --- Event received on ${channel} ---`)
    console.log(`[Search Service] Event type: ${event.type}`)

    if (event.type === 'book:created') {
        console.log(`[Search Service] Adding "${event.data.title}" to search index...`)
        console.log(`[Search Service] Search index updated. Book is now searchable.`)
    }

    if (event.type === 'book:deleted') {
        console.log(`[Search Service] Removing book id:${event.data.id} from search index...`)
        console.log(`[Search Service] Search index cleaned.`)
    }
})