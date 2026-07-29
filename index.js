const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

// ── In-memory store ──────────────────────────────────────────────────────────
const users = {}      // { [_id]: { _id, username } }
const exercises = {}  // { [_id]: [ { description, duration, date } ] }
let idCounter = 1

function generateId() {
  return (idCounter++).toString(36) + Math.random().toString(36).slice(2, 6)
}

// ── Routes ───────────────────────────────────────────────────────────────────

// Serve the front-end
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
})

// POST /api/users — create a new user
app.post('/api/users', (req, res) => {
  const { username } = req.body
  if (!username || !username.trim()) {
    return res.status(400).json({ error: 'username is required' })
  }
  const _id = generateId()
  const user = { username: username.trim(), _id }
  users[_id] = user
  exercises[_id] = []
  res.json(user)
})

// GET /api/users — list all users
app.get('/api/users', (req, res) => {
  res.json(Object.values(users))
})

// POST /api/users/:_id/exercises — add an exercise for a user
app.post('/api/users/:_id/exercises', (req, res) => {
  const { _id } = req.params
  const user = users[_id]
  if (!user) {
    return res.status(404).json({ error: 'user not found' })
  }

  const { description, duration, date } = req.body
  if (!description || !duration) {
    return res.status(400).json({ error: 'description and duration are required' })
  }

  const parsedDuration = parseInt(duration, 10)
  if (isNaN(parsedDuration)) {
    return res.status(400).json({ error: 'duration must be a number' })
  }

  // Use provided date or default to today
  let exerciseDate
  if (date && date.trim()) {
    exerciseDate = new Date(date)
    if (isNaN(exerciseDate.getTime())) {
      return res.status(400).json({ error: 'invalid date' })
    }
  } else {
    exerciseDate = new Date()
  }

  const entry = {
    description: description.trim(),
    duration: parsedDuration,
    date: exerciseDate.toDateString()
  }

  exercises[_id].push(entry)

  res.json({
    _id: user._id,
    username: user.username,
    date: entry.date,
    duration: entry.duration,
    description: entry.description
  })
})

// GET /api/users/:_id/logs — retrieve a user's exercise log
// Optional query params: from (yyyy-mm-dd), to (yyyy-mm-dd), limit (number)
app.get('/api/users/:_id/logs', (req, res) => {
  const { _id } = req.params
  const user = users[_id]
  if (!user) {
    return res.status(404).json({ error: 'user not found' })
  }

  let log = [...exercises[_id]]

  const { from, to, limit } = req.query

  if (from) {
    const fromDate = new Date(from)
    if (!isNaN(fromDate.getTime())) {
      log = log.filter(e => new Date(e.date) >= fromDate)
    }
  }

  if (to) {
    const toDate = new Date(to)
    if (!isNaN(toDate.getTime())) {
      log = log.filter(e => new Date(e.date) <= toDate)
    }
  }

  if (limit) {
    const n = parseInt(limit, 10)
    if (!isNaN(n)) {
      log = log.slice(0, n)
    }
  }

  res.json({
    _id: user._id,
    username: user.username,
    count: log.length,
    log
  })
})

// ── Start server ─────────────────────────────────────────────────────────────
const listener = app.listen(process.env.PORT || 5000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
