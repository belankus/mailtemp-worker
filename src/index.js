/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

const PostalMime = require('postal-mime');

async function streamToArrayBuffer(stream, streamSize) {
	let result = new Uint8Array(streamSize);
	let bytesRead = 0;
	const reader = stream.getReader();
	while (true) {
		const { done, value } = await reader.read();
		if (done) {
			break;
		}
		result.set(value, bytesRead);
		bytesRead += value.length;
	}
	return result;
}

export default {
	async email(message, env, ctx) {
		const rawEmail = await streamToArrayBuffer(message.raw, message.rawSize);
		const parser = new PostalMime.default();
		const parsedEmail = await parser.parse(rawEmail);
		const { from, to, subject, text, html, attachments } = parsedEmail;

		try {
			// Proses email (contoh: log data atau simpan ke R2)
			console.log('Received email:', { from, to, subject, text });

			// Simpan lampiran di Cloudflare R2
			const r2KeysAttach = [];
			if (attachments.length > 0) {
				for (const file of attachments) {
					const fileKey = `attachments/${Date.now()}-${file.filename}`;
					await env.mailtemp_bucket.put(fileKey, file.content); // Menyimpan lampiran di R2
					r2KeysAttach.push(fileKey);
				}
			}

			// Kirim data email ke API Backend
			const emailData = {
				fromAddr: from,
				toAddr: to,
				subject,
				textBody: text,
				htmlSanitized: html,
				attachments: r2KeysAttach,
			};

			const apiResponse = await fetch(`${env.API_URL}/api/save-email`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.API_TOKEN}` },
				body: JSON.stringify(emailData),
			});

			if (!apiResponse.ok) {
				if (apiResponse.status === 404) {
					message.setReject('Email address not found');
				}
				throw new Error('Failed to save email data', { cause: apiResponse });
			}

			return new Response('Email processed successfully', { status: 200 });
		} catch (err) {
			console.error('Error processing email:', err);
			return new Response('Error processing email', { status: 500 });
		}
	},

	async scheduled(controller, env, ctx) {
		const apiUrl = `${env.API_URL}/api/cleanup-expired`;

		try {
			const response = await fetch(apiUrl, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.API_TOKEN}` },
			});

			if (response.ok) {
				console.log('Successfully triggered cleanup in Vercel API.');
			} else {
				console.error({
					status: response.status,
					statusText: response.statusText,
				});
			}
		} catch (error) {
			console.error('Error calling Vercel API:', error);
		}
	},
};
