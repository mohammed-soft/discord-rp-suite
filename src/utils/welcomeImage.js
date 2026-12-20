const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const welcomeConfig = require('../config/welcome.config.js');

function roundRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
}

async function renderWelcomeImage({ username, memberCount, inviterName }) {
    const settings = welcomeConfig.WELCOME_IMAGE;
    const canvas = createCanvas(settings.width, settings.height);
    const context = canvas.getContext('2d');

    const backgroundPath = path.resolve(__dirname, '..', '..', settings.backgroundPath || '');
    if (settings.backgroundPath && fs.existsSync(backgroundPath)) {
        const background = await loadImage(backgroundPath);
        context.drawImage(background, 0, 0, canvas.width, canvas.height);
    } else {
        const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#111827');
        gradient.addColorStop(1, settings.usernameColor || '#5C623C');
        context.fillStyle = gradient;
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = 'rgba(255, 255, 255, 0.08)';
        context.fillRect(0, canvas.height - 105, canvas.width, 105);
    }

    context.fillStyle = 'rgba(0, 0, 0, 0.28)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.textAlign = 'center';
    context.fillStyle = '#ffffff';
    context.font = 'bold 42px sans-serif';
    context.fillText(`Welcome to Discord RP Suite ${username}!`, canvas.width / 2, 105);
    context.font = '26px sans-serif';
    context.fillText(`You are member #${memberCount}`, canvas.width / 2, 155);
    context.fillText(`Invited By ${inviterName}`, canvas.width / 2, 195);

    context.fillStyle = 'rgba(255, 255, 255, 0.16)';
    roundRect(context, 98, 240, canvas.width - 196, 94, 18);
    context.fill();
    context.fillStyle = '#ffffff';
    context.font = 'bold 24px sans-serif';
    context.fillText('Discord RP Suite Community', canvas.width / 2, 298);

    return canvas.toBuffer('image/png');
}

module.exports = { renderWelcomeImage };
