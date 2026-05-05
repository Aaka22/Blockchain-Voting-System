const IPFS = require('ipfs-api');

// Infura IPFS now requires authentication.
// NEXT_PUBLIC_ prefix is required for these to be visible in the browser (Next.js frontend).
const projectId = process.env.NEXT_PUBLIC_IPFS_PROJECT_ID || '';
const projectSecret = process.env.NEXT_PUBLIC_IPFS_API_KEY_SECRET || '';

// Use window.btoa for browser compatibility since Buffer is not globally available in browsers.
// Fallback to Buffer for server-side environments.
let auth;
if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
    auth = 'Basic ' + window.btoa(projectId + ':' + projectSecret);
} else {
    auth = 'Basic ' + Buffer.from(projectId + ':' + projectSecret).toString('base64');
}

const ipfs = new IPFS({
    host: 'ipfs.infura.io',
    port: 5001,
    protocol: 'https',
    headers: {
        authorization: auth,
    }
});

export default ipfs;