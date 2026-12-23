export const rooms = [
  [
    'draw',
    'Drawing Studio',
    'Sketch together',
    'Each canvas shows local strokes immediately. The other view waits for the selected delay, so you can see what network latency feels like.',
  ],
  [
    'camp',
    'Control Room',
    'Test an inspection',
    'Interrupting a save leaves the stage unchanged. A retry advances the same inspection once. This simulates a failure before the save completes.',
  ],
  [
    'movies',
    'Cinema',
    'Rank films',
    'Each genre shared with a pick adds one point. The list excludes your picks and sorts equal scores by title.',
  ],
  [
    'auth',
    'Security Room',
    'Change permissions',
    'Each role has a separate set of allowed HTTP methods. Change one grant and compare the response for the same request under another role.',
  ],
  [
    'debug',
    'Maintenance',
    'Restore the skyline',
    'Each cable has up to four ports. After every turn, the game traces matching connections from the generator. Only buildings with a complete path light up.',
  ],
] as const;
