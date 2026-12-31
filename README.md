# Nook & Co. — E-commerce Store

A front-end e-commerce learning project built with plain HTML, CSS and JavaScript. It uses its own fictional branding, generated product imagery and sample prices.

## Run locally
Extract the ZIP into a folder. Open `index.html` in a modern browser, or open the folder in VS Code and use Live Server. No npm installation or API keys are needed. A local server is recommended for consistent localStorage behaviour.

## Features
- Product catalogue with nine sample products
- Search by product name, category or description
- Category filters and price/name sorting
- Add to bag, update quantity, remove items
- Live item counts and subtotal in Indian rupees
- Shopping bag persistence using localStorage
- Responsive layout and keyboard-accessible cart dialog
- Demo checkout (no real transactions)

## Tech stack
HTML5, CSS3, Vanilla JavaScript, Web Storage API

## Code structure
- `index.html`: Page structure
- `style.css`: Layout, styling and responsive rules
- `script.js`: Product data, state, rendering, events and localStorage
- `images/`: Generated demo product photographs

## Learning notes
The JavaScript is divided into numbered sections. Study product data and rendering first, then filtering, event delegation and cart state. Try adding a new product to the array or creating a price-range filter yourself.

This is a frontend demo, not a production commerce system. It has no backend, user accounts, payment processing or order fulfilment. Product images are illustrative generated assets.
