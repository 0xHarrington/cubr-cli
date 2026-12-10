import { test } from 'node:test'
import assert from 'node:assert/strict'

import { generateScramble } from '../src/scramble.js'

const FACES = 'URFBLD'

/**
 * Small seeded PRNG so every run is reproducible.
 */
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * The original golfed implementation from Dashboard.generateScramble,
 * kept verbatim except that the RNG is a parameter (it was Math.random).
 */
function originalGenerateScramble(r) {
  let ret = ''
  let c, b, j, m
  // prettier-ignore
  for(c=b=j=25; j; c+b-5|c-m&&b-m?ret+=("URFBLD"[j--,c=b,b=m]+" 2'"[0|r()*3]+" "):0)
    m=0 | r()*6
  return ret
}

function parseMoves(scramble) {
  return scramble.trim().split(/\s+/)
}

test('matches the original golfed implementation for the same random stream', () => {
  for (let seed = 0; seed < 500; seed++) {
    const expected = originalGenerateScramble(mulberry32(seed))
    const actual = generateScramble(mulberry32(seed))
    assert.equal(actual, expected, `seed ${seed}`)
  }
})

test('consumes the same number of random draws as the original', () => {
  for (let seed = 0; seed < 100; seed++) {
    let originalDraws = 0
    let actualDraws = 0
    const a = mulberry32(seed)
    const b = mulberry32(seed)
    originalGenerateScramble(() => (originalDraws++, a()))
    generateScramble(() => (actualDraws++, b()))
    assert.equal(actualDraws, originalDraws, `seed ${seed}`)
  }
})

test('output format: face, suffix slot, trailing space', () => {
  const scramble = generateScramble(mulberry32(1))
  assert.match(scramble, /^([URFBLD][ 2'] ){25}$/)
  assert.ok(scramble.endsWith(' '))
})

test('scrambles have 25 well-formed moves and obey the face rules', () => {
  for (let seed = 1000; seed < 1500; seed++) {
    const scramble = generateScramble(mulberry32(seed))
    const moves = parseMoves(scramble)
    assert.equal(moves.length, 25, `seed ${seed}`)

    const faces = moves.map((move) => {
      assert.match(move, /^[URFBLD][2']?$/, `seed ${seed}: ${move}`)
      return FACES.indexOf(move[0])
    })

    for (let i = 1; i < faces.length; i++) {
      assert.notEqual(faces[i], faces[i - 1], `seed ${seed}: repeat at ${i}`)
    }
    for (let i = 2; i < faces.length; i++) {
      const isOppositePair = faces[i - 2] + faces[i - 1] === 5
      assert.ok(
        !(isOppositePair && faces[i] === faces[i - 2]),
        `seed ${seed}: X, opposite-of-X, X at ${i}`,
      )
    }
  }
})

test('works with the default Math.random argument', () => {
  for (let i = 0; i < 50; i++) {
    const scramble = generateScramble()
    assert.equal(parseMoves(scramble).length, 25)
    assert.match(scramble, /^([URFBLD][ 2'] ){25}$/)
  }
})
