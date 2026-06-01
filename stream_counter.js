const http = require('http');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  // Перевіряємо, чи це POST-запит на маршрут /count
  if (req.method === 'POST' && req.url === '/count') {
    let bytes = 0;
    let chunks = 0;

    // Підписуємося на подію 'data', яка спрацьовує при отриманні кожної порції даних
    req.on('data', (chunk) => {
      chunks += 1; // Збільшуємо лічильник чанків
      
      // За замовчуванням chunk є об'єктом Buffer. 
      // Властивість .length повертає точний розмір буфера у байтах.
      bytes += chunk.length; 
    });

    // Коли потік даних завершено
    req.on('end', () => {
      // Формуємо об'єкт із результатами
      const result = {
        bytes: bytes,
        chunks: chunks
      };

      // Встановлюємо статус 200 та заголовок для JSON
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result));
    });

    // Про всяк випадок обробляємо можливі помилки потоку
    req.on('error', () => {
      res.statusCode = 500;
      res.end();
    });

  } else {
    // Для всіх інших маршрутів повертаємо 404
    res.statusCode = 404;
    res.end();
  }
});

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});