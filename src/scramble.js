const FACES = 'URFBLD'
const SUFFIXES = " 2'"
const MOVE_COUNT = 25
// Opposite faces (U/D, R/L, F/B) have indices that sum to this.
const OPPOSITE_INDEX_SUM = 5

/**
 * A face is allowed when it differs from the previous face, and the previous
 * two faces are not an opposite pair with this face equal to the one before
 * that (X, opposite-of-X, X). Faces are indices into FACES; null means "none".
 */
function isAllowed(face, previous, twoBack) {
  if (face === previous) return false
  const previousTwoAreOpposite =
    previous !== null && twoBack !== null && previous + twoBack === OPPOSITE_INDEX_SUM
  return !(previousTwoAreOpposite && face === twoBack)
}

/**
 * Generate a 25-move scramble such as "R  U2 F' ...". Each move is a face,
 * one of " ", "2" or "'", and a trailing space, so plain moves leave a double
 * space and the string ends with a space.
 *
 * Random draws per iteration: one for the face, and only if the face is
 * accepted, one for the suffix.
 */
export function generateScramble(random = Math.random) {
  let scramble = ''
  let previous = null
  let twoBack = null
  let movesLeft = MOVE_COUNT

  while (movesLeft > 0) {
    const face = Math.floor(random() * FACES.length)
    if (!isAllowed(face, previous, twoBack)) continue

    const suffix = SUFFIXES[Math.floor(random() * SUFFIXES.length)]
    scramble += FACES[face] + suffix + ' '
    twoBack = previous
    previous = face
    movesLeft--
  }

  return scramble
}
