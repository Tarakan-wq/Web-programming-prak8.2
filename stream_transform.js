const http = require('http');
const fs = require('fs');
const { Transform } = require('stream'); // Імпортуємо клас Transform

const port = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  const baseURL = `http://${req.headers.host}`;
  const parsedUrl = new URL(req.url, baseURL);

  // Перевіряємо метод та маршрут
  if (req.method === 'GET' && parsedUrl.pathname === '/upper') {
    const fileName = parsedUrl.searchParams.get('fileName');

    // ВИМОГА: Якщо fileName відсутній, повернути статус 400
    if (!fileName) {
      res.statusCode = 400;
      return res.end('Bad Request: Missing fileName parameter');
    }

    // ВИМОГА: Якщо файл не існує, повернути статус 400
    // Використовуємо синхронну перевірку для надійності тестів
    if (!fs.existsSync(fileName)) {
      res.statusCode = 400;
      return res.end('Bad Request: File does not exist');
    }

    // ВИМОГА: Повернути статус 200
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });

    // Створюємо потік читання з файлу
    const readStream = fs.createReadStream(fileName);

    // Створюємо потік трансформації
    const toUpperCaseTransform = new Transform({
      // Метод transform викликається для кожного "шматочка" (chunk) даних
      transform(chunk, encoding, callback) {
        // Перетворюємо буфер у рядок, робимо великими літерами
        const upperCaseChunk = chunk.toString().toUpperCase();
        
        // Передаємо змінені дані далі по ланцюжку (перший аргумент - помилка, якщо вона є)
        callback(null, upperCaseChunk);
      }
    });

    // Будуємо ланцюжок: Читання файлу -> Перетворення в Uppercase -> Відповідь клієнту
    readStream.pipe(toUpperCaseTransform).pipe(res);

    // Обробка непередбачуваних помилок читання
    readStream.on('error', () => {
      // Якщо заголовки ще не відправлено, можемо змінити статус
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end('Internal Server Error');
      }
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