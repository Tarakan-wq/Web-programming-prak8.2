const http = require('http');
const fs = require('fs');

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  // Перевіряємо метод та маршрут
  if (req.method === 'POST' && req.url === '/upload') {
    
    // ВИМОГА: Використати fs.createWriteStream()
    const writeStream = fs.createWriteStream('upload.txt');

    // ВИМОГА: Перенаправити тіло запиту у файл. 
    // Оскільки req є Readable Stream, ми можемо зробити pipe прямо у Writable Stream.
    req.pipe(writeStream);

    // Чекаємо подію 'finish' на потоці запису, що означає успішне збереження всіх даних
    writeStream.on('finish', () => {
      // ВИМОГА: Повернути статус 200
      res.statusCode = 200;
      res.end('File uploaded successfully');
    });

    // Додаємо базову обробку помилок на випадок проблем з доступом до файлової системи
    writeStream.on('error', (err) => {
      res.statusCode = 500;
      res.end('Internal Server Error: Could not write file');
    });

  } else {
    // ВИМОГА: Будь-який невідомий маршрут має повертати 404
    res.statusCode = 404;
    res.end('Not Found');
  }
});

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});