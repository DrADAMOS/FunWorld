'use strict';
const http = require('node:http');
http.get('http://127.0.0.1:9222/json', response => {
  let body = '';
  response.setEncoding('utf8');
  response.on('data', chunk => { body += chunk; });
  response.on('end', () => {
    const page = JSON.parse(body).find(target => target.type === 'page');
    const socket = new WebSocket(page.webSocketDebuggerUrl);
    socket.onopen = () => socket.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:'JSON.stringify({cur:typeof cur===\"undefined\"?null:cur,active:document.querySelector(\".screen.active\")?.id,text:document.querySelector(\".screen.active\")?.innerText.slice(0,500)})',returnByValue:true}}));
    socket.onmessage = event => {
      const message = JSON.parse(event.data);
      if (message.id === 1) {
        console.log(message.result.result.value);
        socket.close();
      }
    };
  });
}).on('error', error => { console.error(error); process.exitCode = 1; });
