# bytebeat-to-midi
this _only_ supports _bytebeat_ at the moment. floatbeat, funcbeat and signed bytebeat are not supported

## HTTP MIDI downloads

The page is hosted on GitHub Pages, which cannot serve generated files as HTTP attachments. To download MIDI through a normal HTTP response, deploy the included Cloudflare Worker:

1. Install Wrangler and authenticate with `npx wrangler login`.
2. From this repository, run `npx wrangler deploy`.
3. Copy the `workers.dev` URL Wrangler reports.
4. Enter that HTTPS URL in the page's **HTTP Download Server URL** field. Generate a MIDI file, then choose **Save MIDI file**.

The browser posts only the generated Base64 MIDI and filename to the Worker. The Worker validates the MIDI header and returns the bytes with an attachment filename; it does not store the file. The download endpoint must be deployed and its URL entered before saving.
