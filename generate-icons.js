// Скрипт для создания PNG иконок из SVG
const fs = require('fs');
const { createCanvas } = require('canvas');

function createIcon(size) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Фон с градиентом
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    
    // Корабль
    const shipSize = size * 0.4;
    const shipX = (size - shipSize) / 2;
    const shipY = size * 0.3;
    
    ctx.fillStyle = '#2E8B57';
    
    // Палубы корабля
    const deckHeight = size * 0.05;
    const deckWidths = [shipSize, shipSize * 0.75, shipSize * 0.5, shipSize * 0.25];
    
    deckWidths.forEach((width, index) => {
        const x = shipX + (shipSize - width) / 2;
        const y = shipY + index * deckHeight;
        ctx.fillRect(x, y, width, deckHeight);
    });
    
    // Волны
    ctx.strokeStyle = '#87CEEB';
    ctx.lineWidth = size * 0.02;
    ctx.beginPath();
    
    const waveY = size * 0.7;
    const waveAmplitude = size * 0.05;
    const waveLength = size * 0.1;
    
    for (let x = 0; x <= size; x += waveLength) {
        const y = waveY + Math.sin(x / waveLength * Math.PI * 2) * waveAmplitude;
        if (x === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.stroke();
    
    // Текст
    ctx.fillStyle = 'white';
    ctx.font = `bold ${size * 0.08}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('МОРСКОЙ БОЙ', size / 2, size * 0.9);
    
    return canvas.toBuffer('image/png');
}

// Создаем иконки
try {
    const icon192 = createIcon(192);
    const icon512 = createIcon(512);
    
    fs.writeFileSync('icon-192.png', icon192);
    fs.writeFileSync('icon-512.png', icon512);
    
    console.log('Иконки созданы успешно!');
} catch (error) {
    console.log('Ошибка создания иконок:', error.message);
    console.log('Создаем простые иконки...');
    
    // Создаем простые иконки без canvas
    const simpleIcon192 = createSimpleIcon(192);
    const simpleIcon512 = createSimpleIcon(512);
    
    fs.writeFileSync('icon-192.png', simpleIcon192);
    fs.writeFileSync('icon-512.png', simpleIcon512);
}

function createSimpleIcon(size) {
    // Простая иконка в формате PNG (базовая реализация)
    const canvas = Buffer.alloc(size * size * 4);
    
    for (let i = 0; i < canvas.length; i += 4) {
        const pixelIndex = i / 4;
        const x = pixelIndex % size;
        const y = Math.floor(pixelIndex / size);
        
        // Простой градиент
        const r = Math.floor(102 + (x / size) * 118);
        const g = Math.floor(126 + (y / size) * 118);
        const b = Math.floor(234 + (x / size) * 28);
        
        canvas[i] = r;     // R
        canvas[i + 1] = g; // G
        canvas[i + 2] = b; // B
        canvas[i + 3] = 255; // A
    }
    
    return canvas;
}
