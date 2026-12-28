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

Choose an input format in the page: unsigned bytebeat values retain their
existing 8-bit wrapping behavior, signed bytebeat values are clamped to
`-128..127` and shifted into the MIDI range, and floatbeat values in `-1..1`
are scaled to `0..255` with zero at the midpoint (values outside that range
are clamped) before MIDI conversion. NaN floatbeat samples convert to byte
value `0`, and infinite values clamp to the nearest endpoint instead of
stopping MIDI generation.
JavaScript function expressions and definitions remain supported as bytebeat
code; there is no separate funcbeat input mode.

Choose mono or stereo output separately. Stereo code can return an object with
`left` and `right` properties, return a two-element array such as `[left, right]`,
define functions named `left` and `right`, or declare matching signal variables.
The aliases `l`/`r` and
`channelLeft`/`channelRight` are also recognized. Stereo output pans the left
signal left and the right signal right. Mono output leaves both centered and
sets each channel to 50% MIDI volume. If the code provides only one signal,
it remains a single unpanned output in either mode. Stereo output uses separate
left and right MIDI tracks; mono mode keeps both tracks centered. For example:

```js
(t) => ({ left: (t * 3) & 255, right: (t * 5) & 255 })
```

C support covers common expression and function syntax that can be translated
to JavaScript; it is not a native C compiler, so C libraries, pointers, and
other compiler-specific features are not supported. Output is still converted
to an 8-bit byte for MIDI velocity or pitch.
