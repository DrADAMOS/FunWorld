'use strict';
const fs=require('fs'), vm=require('vm');
const source=fs.readFileSync('app/src/main/assets/games2.js','utf8');
const a=source.indexOf('    /* Search-Safe Minimax AI */');
const b=source.indexOf('    /* Verified Mate-in-1 Puzzles',a);
if(a<0||b<0) throw new Error('AI boundaries not found');
const aiSource=source.slice(a,b);
const ctx={setTimeout:fn=>fn(),gameSessionId:1};
vm.createContext(ctx);
vm.runInContext(aiSource+'\nthis.getBestMoveAI=getBestMoveAI; this.evaluateChessBoard=evaluateChessBoard;',ctx);
function E(){return {R_COUNT:8,C_COUNT:8,getLegalMoves(board,color,state){return [];},isInCheck(){return false;},applyMove(){throw Error('unused');}}}
const engine=E();
let called=false;
ctx.getBestMoveAI(Array.from({length:8},()=>Array(8).fill(null)),engine,{turn:'w',castling:{},enPassant:null},2,1,m=>{called=true;if(m!==null)throw Error('expected null');});
if(!called)throw Error('callback not invoked');
console.log('Chess AI terminal smoke test: PASS');
