# MailTemp Worker

A Cloudflare Worker that receives email and saves the data to PostgreSQL database using an API.

## Features

- Receive email and parse the email content
- Send email content to Main API
- Cron Job for Clean Up database on expire

## Configuration

- Set the `API_URL` environment variable to the Main Application URL
- Set the `API_TOKEN` environment variable to the API token for running protected API on Main Application

## Development

- Run `npm install` to install dependencies
- Run `npm run dev` to start the development server
- Run `npm run deploy` to deploy the Worker to Cloudflare

## Testing

Run this command on your Shell for Email local testing

```
curl --request POST 'http://localhost:8787/cdn-cgi/handler/email' \
  --url-query 'from=sender@example.com' \
  --url-query 'to=recipient@example.com' \
  --header 'Content-Type: application/json' \
  --data-raw 'Received: from smtp.example.com (127.0.0.1)
        by cloudflare-email.com (unknown) id 4fwwffRXOpyR
        for <recipient@example.com>; Tue, 27 Aug 2024 15:50:20 +0000
From: "John" <sender@example.com>
Reply-To: sender@example.com
To: recipient@example.com
Subject: Testing Email Workers Local Dev
Content-Type: text/html; charset="windows-1252"
X-Mailer: Curl
Date: Tue, 27 Aug 2024 08:49:44 -0700
Message-ID: <6114391943504294873000@ZSH-GHOSTTY>

Hi there'
```

Run this command on your Shell to run Schedule immediately

```
curl "http://localhost:8787/cdn-cgi/handler/scheduled"
```

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
