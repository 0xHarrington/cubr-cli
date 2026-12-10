import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PassThrough } from 'node:stream'
import { setTimeout as sleep } from 'node:timers/promises'

import { startTimer } from '../dist/timer-app.js'

const KEYS = {
  space: ' ',
  q: 'q',
  escape: '\x1b',
  'C-c': '\x03',
}

/**
 * Mount the real app on a blessed screen backed by fake streams, so no
 * terminal is needed. Keys are written to the input stream as raw bytes, the
 * same path a real terminal takes through blessed's keypress parser.
 */
function mount() {
  const input = new PassThrough()
  input.isTTY = true
  input.setRawMode = () => {}

  const output = new PassThrough()
  output.isTTY = true
  output.columns = 120
  output.rows = 36
  output.resume() // nobody reads the escape codes; keep the stream flowing

  let quitCalls = 0
  const screen = startTimer({
    input,
    output,
    terminal: 'xterm-256color',
    quit: () => {
      quitCalls++
    },
  })

  const all = []
  const collect = (el) => {
    all.push(el)
    el.children.forEach(collect)
  }
  collect(screen)

  const byLabel = (type, label) =>
    all.filter((el) => el.type === type && el.options.label === label)

  const textOf = (el) =>
    el.children
      .filter((c) => c.type === 'text')
      .map((c) => c.getContent())
      .join('')

  const app = {
    screen,
    get quitCalls() {
      return quitCalls
    },
    timerBox: () => byLabel('bigtext', 'Timer')[0],
    listBox: () => byLabel('list', 'Times')[0],
    scrambleBox: () => byLabel('box', 'Times')[0],
    timerText: () => textOf(app.timerBox()),
    scrambleText: () => textOf(app.scrambleBox()),
    listItems: () => [...app.listBox().ritems],
    press(name) {
      input.write(KEYS[name])
    },
    async waitFor(predicate, what, timeoutMs = 2000) {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        if (predicate()) return
        await sleep(5)
      }
      assert.fail(`timed out waiting for ${what}`)
    },
    async close() {
      // Stop a running timer so its interval does not keep the process alive.
      if (app.timerText().includes('"isTiming":true')) {
        // Let at least one 10ms tick run first. totalElapsedSeconds starts as
        // the number 0, and stopping before the first tick pushes that number
        // into the list, which blessed's List cannot render (latent app bug,
        // not reachable by a human, deliberately not fixed here).
        await sleep(40)
        app.press('space')
        await app.waitFor(() => !app.timerText().includes('"isTiming":true'), 'timer to stop')
      }
      screen.destroy()
    },
  }
  return app
}

test('on start: three labelled boxes, Timer shows 0, scramble and list empty', async () => {
  const app = await mount()
  try {
    await app.waitFor(() => app.timerText() === '0', 'initial render')

    assert.equal(app.scrambleBox().options.label, 'Times')
    assert.equal(app.listBox().options.label, 'Times')
    assert.equal(app.timerBox().options.label, 'Timer')

    assert.equal(app.timerText(), '0')
    assert.equal(app.scrambleText(), '')
    assert.deepEqual(app.listItems(), [])

    // Layout: scramble across the top, list at the left, Timer to its right.
    assert.equal(app.scrambleBox().atop, 0)
    assert.ok(app.listBox().atop > app.scrambleBox().atop)
    assert.equal(app.listBox().aleft, 0)
    assert.ok(app.timerBox().aleft > app.listBox().aleft)
  } finally {
    await app.close()
  }
})

test('first Space starts timing and shows a 25-move scramble', async () => {
  const app = await mount()
  try {
    app.press('space')
    await app.waitFor(() => app.timerText().includes('"isTiming":true'), 'timing to start')

    const parsed = JSON.parse(app.timerText())
    assert.equal(parsed.isTiming, true)

    const moves = app.scrambleText().trim().split(/\s+/)
    assert.equal(moves.length, 25)
    for (const move of moves) assert.match(move, /^[URFBLD][2']?$/)
  } finally {
    await app.close()
  }
})

test('second Space stops, records one time and shows it in the Timer', async () => {
  const app = await mount()
  try {
    app.press('space')
    await app.waitFor(() => app.timerText().includes('"isTiming":true'), 'timing to start')
    await sleep(60)

    app.press('space')
    await app.waitFor(() => app.listItems().length === 1, 'time to be recorded')
    await app.waitFor(() => /^\d+\.\d{2}$/.test(app.timerText()), 'timer to show the time')

    const [recorded] = app.listItems()
    assert.match(recorded, /^\d+\.\d{2}$/)
    assert.equal(app.timerText(), recorded)
    assert.ok(Number(recorded) > 0)
  } finally {
    await app.close()
  }
})

for (const key of ['q', 'escape', 'C-c']) {
  test(`${key} invokes the quit callback`, async () => {
    const app = await mount()
    try {
      await app.waitFor(() => app.timerText() === '0', 'initial render')
      assert.equal(app.quitCalls, 0)
      app.press(key)
      await app.waitFor(() => app.quitCalls === 1, `${key} to call quit`)
      assert.equal(app.quitCalls, 1)
    } finally {
      await app.close()
    }
  })
}
