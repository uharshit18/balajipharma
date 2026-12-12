import { google } from 'googleapis';

// Service-account auth from the Vercel env vars GOOGLE_CLIENT_EMAIL + GOOGLE_PRIVATE_KEY (used by api/stock.js).
export const getAuth = (scopes = ['https://www.googleapis.com/auth/devstorage.read_only']) => {
    // Vercel Environment Variables need to handle newlines in private keys correctly
    let privateKey = process.env.GOOGLE_PRIVATE_KEY;

    if (privateKey) {
        // 0. CHECK FOR JSON: If user pasted the whole google-services.json file content
        if (privateKey.trim().startsWith('{')) {
            try {
                const keyFile = JSON.parse(privateKey);
                if (keyFile.private_key) {
                    privateKey = keyFile.private_key;
                }
            } catch (e) {
                // Not valid JSON, proceed as string
            }
        }

        // 1. Remove wrapping double quotes if present (only if not JSON)
        if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
            privateKey = privateKey.slice(1, -1);
        }

        // 2. Handle escaped newlines (literal "\n") -> real newlines
        // logical explanation: many users copy from JSON where it is "\n" literal
        if (privateKey.includes('\\n')) {
            privateKey = privateKey.replace(/\\n/g, '\n');
        }

        // 3. Ensure it looks like a valid PEM key
        // Sometimes spaces are lost or it's a one-liner without newlines
        const header = '-----BEGIN PRIVATE KEY-----';
        const footer = '-----END PRIVATE KEY-----';

        if (!privateKey.includes('-----BEGIN PRIVATE KEY-----')) {
            // User provided just the base64 body (common mistake)
            // We need to clean it and wrap it.
            const body = privateKey.trim();
            privateKey = `-----BEGIN PRIVATE KEY-----\n${body}\n-----END PRIVATE KEY-----`;
        }

        // 4. Final safety cleanup
        // Ensure headers are on their own lines (handling potential bad copy-pastes)
        privateKey = privateKey.replace(/-----BEGIN PRIVATE KEY-----/g, '-----BEGIN PRIVATE KEY-----\n');
        privateKey = privateKey.replace(/-----END PRIVATE KEY-----/g, '\n-----END PRIVATE KEY-----');

        // Collapse multiple newlines just in case and trim
        privateKey = privateKey.replace(/\n+/g, '\n').trim();
    }

    return new google.auth.GoogleAuth({
        credentials: {
            client_email: process.env.GOOGLE_CLIENT_EMAIL,
            private_key: privateKey,
        },
        scopes,
    });
};

