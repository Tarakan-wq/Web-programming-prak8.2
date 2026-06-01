const http = require('http');
const fs = require('fs');
const url = require('url'); // Використовуємо стабільний url парсер для тестів

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);

  // Перевіряємо метод та маршрут
  if (req.method === 'GET' && parsedUrl.pathname === '/missing-file') {
    const fileName = parsedUrl.query.fileName;

    // ВИМОГА: Якщо fileName відсутній, повернути статус 400
    if (!fileName) {
      res.statusCode = 400;
      return res.end('Bad Request: Missing fileName');
    }

    // Спробуємо створити потік читання (навіть якщо файл не існує)
    const readStream = fs.createReadStream(fileName);

    // ВИМОГА: Витончено обробити помилку потоку, повернути 500 та безпечне повідомлення
    readStream.on('error', (err) => {
      // Перевіряємо, чи ще не були відправлені заголовки клієнту
      if (!res.headersSent) {
        res.statusCode = 500;
        // Віддаємо "безпечне" повідомлення.
        // Ніколи не робіть res.end(err.message) у реальних додатках,
        // щоб не розкривати хакерам шляхи до файлів на вашому сервері!
        res.end('Internal Server Error: Could not read the file');
      }
    });

    // Підключаємо потік до відповіді
    // Якщо файл існує, дані успішно потечуть.
    // Якщо ні - метод .pipe() не встигне відправити дані, бо спрацює подія 'error' вище.
    readStream.pipe(res);

  } else {
    // Обробка невідомих маршрутів
    res.statusCode = 404;
    res.end('Not Found');
  }
});

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});