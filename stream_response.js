const http = require('http');
const fs = require('fs');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  // Використовуємо вбудований клас URL для зручного парсингу параметрів
  const baseURL = `http://${req.headers.host}`;
  const parsedUrl = new URL(req.url, baseURL);

  // Перевіряємо маршрут та метод
  if (req.method === 'GET' && parsedUrl.pathname === '/file') {
    // Витягуємо параметр fileName з URL (наприклад: ?fileName=file.txt)
    const fileName = parsedUrl.searchParams.get('fileName');

    // ВИМОГА: Якщо fileName відсутній, повернути статус 400
    if (!fileName) {
      res.statusCode = 400;
      return res.end('Bad Request: Missing fileName parameter');
    }

    // Перевіряємо, чи існує файл перед тим, як відкривати потік
    fs.stat(fileName, (err, stats) => {
      // ВИМОГА: Якщо файл не існує, повернути статус 400
      if (err) {
        res.statusCode = 400;
        return res.end('Bad Request: File does not exist');
      }

      // ВИМОГА: Повернути статус 200 та встановити заголовок Content-Type
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');

      // ВИМОГА: Використати fs.createReadStream()
      const readStream = fs.createReadStream(fileName);

      // ВИМОГА: Перенаправити (pipe) вміст файлу в HTTP-відповідь
      readStream.pipe(res);
      
      // Обробка непередбачуваних помилок під час читання потоку
      readStream.on('error', (streamErr) => {
        res.statusCode = 500;
        res.end('Internal Server Error while reading the file');
      });
    });
  } else {
    // Обробка невідомих маршрутів
    res.statusCode = 404;
    res.end('Not Found');
  }
});

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});