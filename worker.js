const MAX_FORM_BYTES = 1_400_000;
const MAX_MIDI_BYTES = 1_000_000;

function textResponse(message, status) {
  return new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function readLimitedText(request) {
  const reader = request.body?.getReader();
  if (!reader) return '';

  const chunks = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_FORM_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function parseTextForm(body) {
  const fields = Object.create(null);
  for (const line of body.split(/\r?\n/)) {
    const separator = line.indexOf('=');
    if (separator === -1) continue;
    fields[line.slice(0, separator)] = line.slice(separator + 1);
  }
  return fields;
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return textResponse('Use POST to download a MIDI file.', 405);
    }

    if (!request.headers.get('Content-Type')?.startsWith('text/plain')) {
      return textResponse('Expected a plain-text form submission.', 415);
    }

    const body = await readLimitedText(request);
    if (body === null) {
      return textResponse('MIDI upload is too large.', 413);
    }

    const fields = parseTextForm(body);
    const encodedMidi = fields.base64 || '';
    if (
      encodedMidi.length === 0 ||
      encodedMidi.length > Math.ceil(MAX_MIDI_BYTES / 3) * 4 ||
      encodedMidi.length % 4 !== 0 ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encodedMidi)
    ) {
      return textResponse('Invalid MIDI data.', 400);
    }

    let binary;
    try {
      binary = atob(encodedMidi);
    } catch {
      return textResponse('Invalid MIDI data.', 400);
    }
    if (binary.length > MAX_MIDI_BYTES || binary.slice(0, 4) !== 'MThd') {
      return textResponse('The submitted file is not a supported MIDI file.', 400);
    }

    const midi = Uint8Array.from(binary, character => character.charCodeAt(0));
    const requestedFilename = fields.filename || 'bytebeat.mid';
    const filename = requestedFilename
      .replace(/[^A-Za-z0-9_.-]/g, '_')
      .slice(0, 100);
    const safeFilename = filename.endsWith('.mid') ? filename : 'bytebeat.mid';

    return new Response(midi, {
      headers: {
        'Content-Type': 'audio/midi',
        'Content-Disposition': `attachment; filename="${safeFilename}"`,
        'Cache-Control': 'no-store'
      }
    });
  }
};
