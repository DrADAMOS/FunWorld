'use strict';

const fs = require('fs');
const vm = require('vm');

const source = fs.readFileSync('app/src/main/assets/games2.js', 'utf8');
const start = source.indexOf('    function createChessEngine(variant) {');
const end = source.indexOf('    /* Search-Safe Minimax AI */', start);
if (start < 0 || end < 0) throw new Error('Chess engine boundaries not found');

const engineSource = source.slice(start, end);
const context = {};
vm.createContext(context);
vm.runInContext(engineSource + '\nthis.createChessEngine = createChessEngine;', context);
const standard = context.createChessEngine('standard');
const mini = context.createChessEngine('mini');

const emptyState = () => ({
    turn: 'w',
    castling: { wK: false, wQ: false, bK: false, bQ: false },
    enPassant: null
});

const emptyBoard = () => Array.from({ length: 8 }, () => Array(8).fill(null));
const pieceMoves = (engine, board, r, c, state = emptyState()) =>
    engine.getPseudoMoves(board, r, c, false, state);
const legalMoves = (engine, board, color, state = emptyState()) =>
    engine.getLegalMoves(board, color, state);
const hasMove = (moves, fr, fc, tr, tc, extra) =>
    moves.some(m => m.fromR === fr && m.fromC === fc && m.toR === tr && m.toC === tc &&
        (!extra || Object.keys(extra).every(k => m[k] === extra[k])));

let passed = 0;
let failed = 0;
function assert(name, condition) {
    if (!condition) {
        failed++;
        console.error('[FAIL]', name);
        return;
    }
    passed++;
    console.log('[PASS]', name);
}
function assertEqual(name, expected, actual) {
    assert(name + ' | expected ' + expected + ', got ' + actual, expected === actual);
}
function run(name, fn) {
    try {
        fn();
    } catch (err) {
        failed++;
        console.error('[FAIL]', name, err && err.stack ? err.stack : err);
    }
}

// -------------------- Perft --------------------
function perft(engine, board, depth, turn, castling, enPassant) {
    if (depth === 0) return 1;
    const state = { turn, castling, enPassant };
    const moves = engine.getLegalMoves(board, turn, state);
    let nodes = 0;
    for (const move of moves) {
        const next = engine.applyMove(board, move, 'Q', state);
        nodes += perft(engine, next.nextB, depth - 1, next.nextState.turn,
            next.nextState.castling, next.nextState.enPassant);
    }
    return nodes;
}

run('Initial position perft', () => {
    const board = standard.getInitialBoard();
    const castling = { wK: true, wQ: true, bK: true, bQ: true };
    assertEqual('Perft depth 1', 20, perft(standard, board, 1, 'w', castling, null));
    assertEqual('Perft depth 2', 400, perft(standard, board, 2, 'w', castling, null));
    assertEqual('Perft depth 3', 8902, perft(standard, board, 3, 'w', castling, null));
});

run('Kiwipete perft', () => {
    const board = [
        ['bR', null, null, null, 'bK', null, null, 'bR'],
        ['bP', null, 'bP', 'bP', 'bQ', 'bP', 'bB', null],
        ['bB', 'bN', null, null, 'bP', 'bN', 'bP', null],
        [null, null, null, 'wP', 'wN', null, null, null],
        [null, 'bP', null, null, 'wP', null, null, null],
        [null, null, 'wN', null, null, 'wQ', null, 'bP'],
        ['wP', 'wP', 'wP', 'wB', 'wB', 'wP', 'wP', 'wP'],
        ['wR', null, null, null, 'wK', null, null, 'wR']
    ];
    const castling = { wK: true, wQ: true, bK: true, bQ: true };
    assertEqual('Kiwipete depth 1', 48, perft(standard, board, 1, 'w', castling, null));
    assertEqual('Kiwipete depth 2', 2039, perft(standard, board, 2, 'w', castling, null));
    const rootMoves = legalMoves(standard, board, 'w', { turn:'w', castling, enPassant:null })
        .map(m => String.fromCharCode(97 + m.fromC) + (8 - m.fromR) + String.fromCharCode(97 + m.toC) + (8 - m.toR))
        .sort();
    console.log('[KIWIPETE ROOT]', rootMoves.join(' '));

});

// -------------------- Individual piece geometry --------------------
run('Pawn movement/capture', () => {
    const b = emptyBoard();
    b[6][4] = 'wP'; b[5][3] = 'bN';
    const moves = pieceMoves(standard, b, 6, 4);
    assert('White pawn one-step', hasMove(moves, 6,4,5,4));
    assert('White pawn two-step', hasMove(moves, 6,4,4,4, { isDoublePawn: true }));
    assert('White pawn diagonal capture', hasMove(moves, 6,4,5,3));
    assert('White pawn cannot move diagonally without capture', !hasMove(moves, 6,4,5,5));
});

run('Black pawn movement/capture', () => {
    const b = emptyBoard();
    b[1][4] = 'bP'; b[2][3] = 'wN';
    const moves = pieceMoves(standard, b, 1, 4);
    assert('Black pawn one-step', hasMove(moves, 1,4,2,4));
    assert('Black pawn two-step', hasMove(moves, 1,4,3,4, { isDoublePawn: true }));
    assert('Black pawn diagonal capture', hasMove(moves, 1,4,2,3));
});

run('Knight geometry', () => {
    const b = emptyBoard();
    b[4][4] = 'wN'; b[2][3] = 'bP'; b[3][2] = 'wP';
    const moves = pieceMoves(standard, b, 4, 4);
    assertEqual('Knight has 7 available destinations', 7, moves.length);
    assert('Knight captures enemy', hasMove(moves,4,4,2,3));
    assert('Knight cannot capture own piece', !hasMove(moves,4,4,3,2));
});

run('Bishop blocking/capture', () => {
    const b = emptyBoard();
    b[4][4] = 'wB'; b[2][2] = 'bP'; b[6][6] = 'wP';
    const moves = pieceMoves(standard, b, 4, 4);
    assert('Bishop captures first enemy', hasMove(moves,4,4,2,2));
    assert('Bishop stops after capture', !hasMove(moves,4,4,1,1));
    assert('Bishop stops at own piece', !hasMove(moves,4,4,7,7));
});

run('Rook blocking/capture', () => {
    const b = emptyBoard();
    b[4][4] = 'wR'; b[4][7] = 'bP'; b[4][1] = 'wP';
    const moves = pieceMoves(standard, b, 4, 4);
    assert('Rook captures first enemy', hasMove(moves,4,4,4,7));
    assert('Rook stops after capture', !hasMove(moves,4,4,4,0));
    assert('Rook stops at own piece', !hasMove(moves,4,4,4,0));
});

run('Queen combines rook and bishop', () => {
    const b = emptyBoard();
    b[4][4] = 'wQ';
    const moves = pieceMoves(standard, b, 4, 4);
    assertEqual('Queen has 27 empty-board moves', 27, moves.length);
});

run('King geometry', () => {
    const b = emptyBoard();
    b[4][4] = 'wK'; b[3][3] = 'bP'; b[3][4] = 'wP';
    const moves = pieceMoves(standard, b, 4, 4);
    assert('King captures enemy', hasMove(moves,4,4,3,3));
    assert('King cannot capture own piece', !hasMove(moves,4,4,3,4));
    assertEqual('King has 7 reachable squares', 7, moves.length);
});

// -------------------- Attack/check legality --------------------
run('Sliding pieces attack enemy king', () => {
    let b = emptyBoard();
    b[7][0] = 'wR'; b[0][0] = 'bK';
    assert('Rook gives check', standard.isInCheck(b, 'b'));

    b = emptyBoard();
    b[7][0] = 'wB'; b[6][1] = 'bK';
    assert('Bishop gives check', standard.isInCheck(b, 'b'));

    b = emptyBoard();
    b[7][0] = 'wQ'; b[0][0] = 'bK';
    assert('Queen gives check', standard.isInCheck(b, 'b'));
});

run('Knight/pawn/king attacks', () => {
    let b = emptyBoard();
    b[4][4] = 'wN'; b[2][3] = 'bK';
    assert('Knight gives check', standard.isInCheck(b, 'b'));

    b = emptyBoard();
    b[3][3] = 'wP'; b[2][4] = 'bK';
    assert('Pawn gives check on empty attack map', standard.isInCheck(b, 'b'));

    b = emptyBoard();
    b[4][4] = 'wK'; b[5][5] = 'bK';
    assert('Adjacent kings are mutually attacking', standard.isInCheck(b, 'b'));
    assert('Adjacent kings are mutually attacking', standard.isInCheck(b, 'w'));
});

run('King cannot move into attacked square', () => {
    const b = emptyBoard();
    b[7][4] = 'wK'; b[0][4] = 'bK'; b[5][4] = 'bR';
    const moves = legalMoves(standard, b, 'w');
    assert('King cannot step onto rook line', !hasMove(moves,7,4,6,4));
});

run('Pinned piece cannot expose own king', () => {
    const b = emptyBoard();
    b[7][4] = 'wK'; b[6][4] = 'wR'; b[0][4] = 'bR'; b[0][0] = 'bK';
    const moves = legalMoves(standard, b, 'w');
    assert('Pinned rook cannot leave file', !hasMove(moves,6,4,6,3));
    assert('Pinned rook may remain on checking line', hasMove(moves,6,4,5,4));
});

// -------------------- Castling --------------------
run('Castling legal when clear and safe', () => {
    const b = emptyBoard();
    b[7][4] = 'wK'; b[7][7] = 'wR'; b[7][0] = 'wR'; b[0][4] = 'bK';
    const state = { turn:'w', castling:{wK:true,wQ:true,bK:true,bQ:true}, enPassant:null };
    const moves = legalMoves(standard, b, 'w', state);
    assert('Kingside castle available', hasMove(moves,7,4,7,6));
    assert('Queenside castle available', hasMove(moves,7,4,7,2));
});

run('Castling blocked by pieces', () => {
    const b = emptyBoard();
    b[7][4] = 'wK'; b[7][7] = 'wR'; b[7][5] = 'wB'; b[0][4] = 'bK';
    const state = { turn:'w', castling:{wK:true,wQ:false,bK:false,bQ:false}, enPassant:null };
    assert('Blocked kingside castle unavailable', !hasMove(legalMoves(standard,b,'w',state),7,4,7,6));
});

run('Castling forbidden through check', () => {
    const b = emptyBoard();
    b[7][4] = 'wK'; b[7][7] = 'wR'; b[0][4] = 'bK'; b[0][5] = 'bR';
    const state = { turn:'w', castling:{wK:true,wQ:false,bK:false,bQ:false}, enPassant:null };
    assert('Castle through attacked f1 unavailable', !hasMove(legalMoves(standard,b,'w',state),7,4,7,6));
});

run('Castling forbidden into check', () => {
    const b = emptyBoard();
    b[7][4] = 'wK'; b[7][7] = 'wR'; b[0][4] = 'bK'; b[0][6] = 'bR';
    const state = { turn:'w', castling:{wK:true,wQ:false,bK:false,bQ:false}, enPassant:null };
    assert('Castle into attacked g1 unavailable', !hasMove(legalMoves(standard,b,'w',state),7,4,7,6));
});

run('Castling forbidden while already in check', () => {
    const b = emptyBoard();
    b[7][4] = 'wK'; b[7][7] = 'wR'; b[0][4] = 'bK'; b[7][0] = 'bR';
    const state = { turn:'w', castling:{wK:true,wQ:false,bK:false,bQ:false}, enPassant:null };
    assert('Cannot castle out of check', !hasMove(legalMoves(standard,b,'w',state),7,4,7,6));
});

run('Castling rights disappear', () => {
    const b = standard.getInitialBoard();
    const state = { turn:'w', castling:{wK:true,wQ:true,bK:true,bQ:true}, enPassant:null };
    const kingMove = {fromR:7,fromC:4,toR:6,toC:4};
    let next = standard.applyMove(b, kingMove, 'Q', state);
    assert('King move removes both white rights', !next.nextState.castling.wK && !next.nextState.castling.wQ);

    const rookBoard = emptyBoard();
    rookBoard[7][4]='wK'; rookBoard[7][7]='wR'; rookBoard[0][4]='bK';
    const rookState = {turn:'w',castling:{wK:true,wQ:false,bK:false,bQ:false},enPassant:null};
    next = standard.applyMove(rookBoard,{fromR:7,fromC:7,toR:6,toC:7},'Q',rookState);
    assert('Moving h1 rook removes kingside rights', !next.nextState.castling.wK);

    const captureBoard = emptyBoard();
    captureBoard[7][4]='wK'; captureBoard[7][7]='wR'; captureBoard[0][4]='bK'; captureBoard[6][7]='bR';
    const captureState = {turn:'b',castling:{wK:true,wQ:false,bK:false,bQ:false},enPassant:null};
    next = standard.applyMove(captureBoard,{fromR:6,fromC:7,toR:7,toC:7},'Q',captureState);
    assert('Capturing h1 rook removes white kingside rights', !next.nextState.castling.wK);
});

// -------------------- En passant / promotion --------------------
run('En passant is immediate and removes the captured pawn', () => {
    const b = emptyBoard();
    b[3][4] = 'wP'; b[3][3] = 'bP'; b[7][4] = 'wK'; b[0][4] = 'bK';
    const state = {turn:'w',castling:{wK:false,wQ:false,bK:false,bQ:false},enPassant:{r:2,c:3}};
    const moves = legalMoves(standard,b,'w',state);
    const ep = moves.find(m => m.isEnPassant);
    assert('En passant move generated', !!ep);
    if (ep) {
        const next = standard.applyMove(b,ep,'Q',state);
        assert('En passant removes adjacent pawn', next.nextB[3][3] === null);
        assert('En passant places pawn on target', next.nextB[2][3] === 'wP');
    }

    const invalid = {...state,enPassant:{r:2,c:3}};
    b[3][3] = 'wP';
    assert('En passant requires enemy pawn', !legalMoves(standard,b,'w',invalid).some(m=>m.isEnPassant));
});

run('Promotion accepts only Q/R/B/N', () => {
    const b = emptyBoard();
    b[1][0] = 'wP'; b[7][4] = 'wK'; b[0][4] = 'bK';
    const state = emptyState();
    const move = legalMoves(standard,b,'w',state).find(m=>m.toR===0 && m.toC===0);
    assert('Promotion move exists', !!move);
    if (move) {
        assert('Promotes to knight', standard.applyMove(b,move,'N',state).nextB[0][0] === 'wN');
        assert('Invalid promotion defaults to queen', standard.applyMove(b,move,'X',state).nextB[0][0] === 'wQ');
    }
});

// -------------------- Checkmate / stalemate --------------------
run('Checkmate and stalemate', () => {
    let b = emptyBoard();
    b[0][0] = 'bK'; b[1][1] = 'wQ'; b[2][2] = 'wK';
    assert('Known checkmate position', standard.isInCheck(b,'b') && legalMoves(standard,b,'b').length === 0);

    b = emptyBoard();
    b[0][0] = 'bK'; b[1][2] = 'wK'; b[2][1] = 'wQ';
    assert('Known stalemate position', !standard.isInCheck(b,'b') && legalMoves(standard,b,'b').length === 0);
});

// -------------------- Mini board --------------------
run('Mini board disables standard-only castling and double-step', () => {
    const b = mini.getInitialBoard();
    const state = {turn:'w',castling:{wK:true,wQ:true,bK:true,bQ:true},enPassant:null};
    assert('Mini board has no castling', !mini.getLegalMoves(b,'w',state).some(m=>m.isCastleK||m.isCastleQ));
    assert('Mini pawn has no double-step', !pieceMoves(mini,b,3,0,state).some(m=>m.isDoublePawn));
});

console.log('Chess legality suite: ' + passed + ' passed, ' + failed + ' failed.');
if (failed) process.exit(1);
