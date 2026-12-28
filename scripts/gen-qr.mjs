// QR code for the AR menu page. Usage: npm run qr -- https://your-domain.example/ar-menu
// Without an argument it encodes the placeholder demo address, which you must replace after deploying.
import QRCode from 'qrcode'
const url = process.argv[2] || 'https://example.com/ar-menu?table=12'
await QRCode.toFile('public/qr-ar-menu.png', url, { width: 640, margin: 2, color: { dark: '#14100d', light: '#efe6d6' } })
console.log('wrote public/qr-ar-menu.png ->', url)
