const fs = require('fs');

function getChessPieceSVG(pieceStr) {
    if (!pieceStr) return '';
    const color = pieceStr[0]; // 'w' or 'b'
    const type = pieceStr[1];  // 'P','N','B','R','Q','K'

    const strokeColor = '#33305A';
    const fillColor = color === 'w' ? '#FFFFFF' : '#33305A';
    const detailColor = color === 'w' ? '#33305A' : '#FFFFFF';

    const colorLabel = color === 'w' ? 'White' : 'Black';
    const typeNames = {
        P: 'Pawn', N: 'Knight', B: 'Bishop', R: 'Rook', Q: 'Queen', K: 'King'
    };
    const label = `${colorLabel} ${typeNames[type] || 'Piece'}`;

    let shapes = '';

    if (type === 'P') {
        shapes = `
            <path d="M 22.5 9 C 19.8 9 17.6 11.2 17.6 13.9 C 17.6 15.4 18.3 16.7 19.4 17.6 C 17.4 19.2 16.5 22 16.5 25 C 16.5 27 15 28.5 15 28.5 C 15 28.5 17 29.5 22.5 29.5 C 28 29.5 30 28.5 30 28.5 C 30 28.5 28.5 27 28.5 25 C 28.5 22 27.6 19.2 25.6 17.6 C 26.7 16.7 27.4 15.4 27.4 13.9 C 27.4 11.2 25.2 9 22.5 9 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 14 31.5 L 31 31.5 L 31 35.5 C 31 37.5 14 37.5 14 35.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 11.5 38.5 L 33.5 38.5 L 33.5 41 L 11.5 41 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
        `;
        if (color === 'b') {
            shapes += `<path d="M 17.5 26.5 C 20 28 25 28 27.5 26.5" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />`;
        }
    } else if (type === 'N') {
        shapes = `
            <path d="M 22 8.5 C 22 8.5 21 6.5 18 6.5 C 15 6.5 12 9.5 12 13.5 C 12 16.5 14 18.5 14 18.5 C 14 18.5 12 19.5 11 21.5 C 10 23.5 11 25.5 13 26.5 C 15 27.5 17 26.5 17 26.5 C 17 26.5 15 29.5 16 32.5 L 31 32.5 C 31 32.5 30 26.5 29 23.5 C 28 20.5 29 16.5 31 13.5 C 32 10.5 31 7.5 28 7.5 C 25 7.5 23 9.5 22 8.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 14 34.5 L 31 34.5 C 31 36.5 14 36.5 14 34.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 11.5 38.5 L 33.5 38.5 L 33.5 41 L 11.5 41 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <circle cx="17.5" cy="12" r="1.5" fill="${detailColor}" />
            <path d="M 19.5 18.5 C 17.5 19.5 14.5 20.5 13 22.5" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />
        `;
        if (color === 'b') {
            shapes += `<path d="M 24 11.5 C 26 14.5 26 18.5 25 22.5" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />`;
        }
    } else if (type === 'B') {
        shapes = `
            <circle cx="22.5" cy="8" r="2.2" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" />
            <path d="M 22.5 10.5 C 17.5 10.5 14.5 15.5 14.5 21.5 C 14.5 26 17 28.5 22.5 28.5 C 28 28.5 30.5 26 30.5 21.5 C 30.5 15.5 27.5 10.5 22.5 10.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 17 15.5 L 22 20.5" stroke="${detailColor}" stroke-width="2" stroke-linecap="round" />
            <path d="M 14 31.5 L 31 31.5 L 31 35.5 C 31 37.5 14 37.5 14 35.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 11.5 38.5 L 33.5 38.5 L 33.5 41 L 11.5 41 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
        `;
        if (color === 'b') {
            shapes += `<path d="M 17.5 26 C 20 27.5 25 27.5 27.5 26" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />`;
        }
    } else if (type === 'R') {
        shapes = `
            <path d="M 12 11 L 12 16 L 15 16 L 15 13.5 L 20 13.5 L 20 16 L 25 16 L 25 13.5 L 30 13.5 L 30 16 L 33 16 L 33 11 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 13 16 L 32 16 L 31 22 L 14 22 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 14 22 L 31 22 L 29.5 33.5 L 15.5 33.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 13 33.5 L 32 33.5 L 32 36.5 L 13 36.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 11 38.5 L 34 38.5 L 34 41 L 11 41 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
        `;
        if (color === 'b') {
            shapes += `<path d="M 14 22 L 31 22 M 13 33.5 L 32 33.5" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />`;
        }
    } else if (type === 'Q') {
        shapes = `
            <circle cx="8.5" cy="11.5" r="1.8" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5" />
            <circle cx="15.5" cy="9" r="1.8" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5" />
            <circle cx="22.5" cy="8" r="1.8" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5" />
            <circle cx="29.5" cy="9" r="1.8" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5" />
            <circle cx="36.5" cy="11.5" r="1.8" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5" />
            <path d="M 8.5 13.5 L 12 25 L 18 16 L 22.5 25 L 27 16 L 33 25 L 36.5 13.5 C 33 17.5 28 19 22.5 19 C 17 19 12 17.5 8.5 13.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 12 25 C 12 25 15.5 27.5 22.5 27.5 C 29.5 27.5 33 25 33 25 L 31 33.5 L 14 33.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 13 33.5 L 32 33.5 L 32 36.5 C 32 36.5 27 38 22.5 38 C 18 38 13 36.5 13 36.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 11 38.5 L 34 38.5 L 34 41 L 11 41 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
        `;
        if (color === 'b') {
            shapes += `<path d="M 12 25 C 15.5 26.5 29.5 26.5 33 25" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />`;
        }
    } else if (type === 'K') {
        shapes = `
            <path d="M 22.5 4.5 L 22.5 11.5 M 19 8 L 26 8" fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round" />
            <path d="M 11.5 33.5 C 11.5 33.5 11 24.5 14 19.5 C 16.5 15.5 28.5 15.5 31 19.5 C 34 24.5 33.5 33.5 33.5 33.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 11.5 33.5 L 33.5 33.5 L 33.5 36.5 C 33.5 36.5 28 38 22.5 38 C 17 38 11.5 36.5 11.5 36.5 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M 11 38.5 L 34 38.5 L 34 41 L 11 41 Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />
        `;
        if (color === 'w') {
            shapes += `
                <path d="M 22.5 14.5 C 17 18.5 16 27.5 16 33.5" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />
                <path d="M 22.5 14.5 C 28 18.5 29 27.5 29 33.5" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />
            `;
        } else {
            shapes += `
                <path d="M 22.5 4.5 L 22.5 11.5 M 19 8 L 26 8" fill="none" stroke="${detailColor}" stroke-width="2.2" stroke-linecap="round" />
                <path d="M 22.5 14.5 C 17 18.5 16 27.5 16 33.5" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />
                <path d="M 22.5 14.5 C 28 18.5 29 27.5 29 33.5" fill="none" stroke="${detailColor}" stroke-width="1.5" stroke-linecap="round" />
            `;
        }
    }

    return `<svg class="chs-piece-svg" viewBox="0 0 45 45" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
        <g>
            ${shapes}
        </g>
    </svg>`;
}

const pieces = ['wK','wQ','wR','wB','wN','wP','bK','bQ','bR','bB','bN','bP'];
console.log('Testing piece SVG generation:');
pieces.forEach(p => {
    const svg = getChessPieceSVG(p);
    console.log(`[OK] ${p}: ${svg.length} chars`);
});
