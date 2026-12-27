# bytebeat-to-midi

Convert a bytebeat expression or short program into a MIDI file in the browser.
JavaScript expressions, function bodies, and common C-style bytebeat functions
are supported. For example:

Paste a Dollchan Bytebeat link into the import field and select **Import Link**
to load its formula and sample rate.

```c
unsigned char bytebeat(unsigned int t) {
  return (t * (t >> 5 | t >> 8)) + abs(t - 128);
}
```

Math functions such as `abs`, `sqrt`, `sin`, and `pow` are available without a
`Math.` prefix. Constants include `PI`, `TAU`, `E`, and the C-style aliases
`M_PI` and `M_E`. Simple `#include` lines are ignored and object-like
`#define` constants are expanded.

C support covers common expression and function syntax that can be translated
to JavaScript; it is not a native C compiler, so C libraries, pointers, and
other compiler-specific features are not supported. Output is still converted
to an 8-bit byte for MIDI velocity or pitch.
