# Bytebeat to MIDI

Convert a bytebeat expression or short program into a MIDI file in your
browser. Enter JavaScript or supported C-style bytebeat code, set its sample
rate and duration, choose how values map to MIDI, and generate a `.mid` file.

## Import a Dollchan link

Paste a supported Dollchan Bytebeat link into **Import Dollchan Link** and
select **Import Link**. The formula and sample rate are loaded into the form.
Compressed links using the `#4` format are supported; importing requires a
browser with `DecompressionStream` support.

## Input code and formats

The code can be an expression using `t`, a JavaScript function, a short
JavaScript program, or a supported C-style function. For example:

```c
unsigned char bytebeat(unsigned int t) {
  return (t * (t >> 5 | t >> 8)) + abs(t - 128);
}
```

Math functions such as `abs`, `sqrt`, `sin`, and `pow` are available without a
`Math.` prefix. Constants include `PI`, `TAU`, `E`, and the C-style aliases
`M_PI` and `M_E`. Simple `#include` lines are ignored and object-like
`#define` constants are expanded.

Select the input format to interpret each sample:

- **Unsigned bytebeat** wraps the result to an 8-bit value (`0..255`).
- **Signed bytebeat** clamps to `-128..127` and shifts that range to `0..255`.
- **Floatbeat** expects a signed waveform in `-1..1`. It maps `-1` to `0`,
  `0` to the midpoint, and `1` to `255`; values outside the range are clamped.
  NaN becomes `0`, while infinities clamp to the nearest endpoint.

JavaScript function expressions and definitions are supported as bytebeat
code; there is no separate funcbeat mode.

## MIDI output

**Conversion Method** controls how each 8-bit sample becomes MIDI:

- **Fixed pitch, bytebeat controls velocity** uses the selected MIDI note and
  maps the sample to velocity.
- **Bytebeat controls pitch, full velocity** maps the sample to MIDI pitch and
  uses full velocity.

**Sample Rate** sets samples per second. **Duration** is the number of samples
to generate. **PPQ Resolution** sets the MIDI timing resolution; the generated
tempo is calculated so each sample lasts `1 / sample rate` seconds.

Choose **Mono** or **Stereo** output. To provide two signals, return an array
with the left signal first and the right signal second:

```js
[t, t * 1.5]
```

This sends `t` to the left track and `t * 1.5` to the right track. Objects with
`left` and `right` properties, functions named `left` and `right`, and matching
signal variables are also recognized. Aliases `l`/`r` and
`channelLeft`/`channelRight` are supported.

Stereo input generates separate Left and Right MIDI tracks, hard-panned left
and right. Both tracks start together and share the same sample timing. Mono
output keeps both tracks centered at 50% MIDI channel volume. If the code
returns only one signal, it generates a single unpanned track in either output
mode.

## Compatibility

C-style support translates common expression and function syntax to
JavaScript; this is not a native C compiler. C libraries, pointers, and other
compiler-specific features are not supported.
