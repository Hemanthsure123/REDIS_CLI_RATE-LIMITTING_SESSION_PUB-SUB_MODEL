const Redis = require('ioredis')

const subscriber = new Redis({
    host: '127.0.0.1',
    port: 6379
})

subscriber.subscribe('book:events', (err, count) => {
    if (err) {
        console.error('Failed to subscribe:', err)
        return
    }
    console.log(`Subscribed to ${count} channel(s). Waiting for events...`)
})

subscriber.on('message', (channel, message) => {
    const event = JSON.parse(message)
    console.log(`\n--- New event on channel: ${channel} ---`)
    console.log(`Event type: ${event.type}`)
    console.log(`Data: ${JSON.stringify(event.data, null, 2)}`)

    if (event.type === 'book:created') {
        console.log(`ACTION: Send "New book added" email to subscribers`)
    }

    if (event.type === 'book:deleted') {
        console.log(`ACTION: Remove book ${event.data.id} from search index`)
    }
})