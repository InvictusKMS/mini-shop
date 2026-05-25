# Мини-магазин товаров

Учебное клиент-серверное приложение на Java Spring Boot с REST API, H2 Database, Swagger UI и простым frontend на HTML/CSS/JavaScript.

## Что реализовано

- CRUD для товаров
- CRUD для заказов
- Поиск товаров по названию
- Фильтрация товаров по категории
- Сортировка товаров по цене
- Оформление заказа с клиентской страницы
- Автоматическое уменьшение остатка товара после заказа
- Ошибка при недостаточном количестве товара
- Swagger UI для тестирования API
- H2 Console для просмотра базы
- Тестовые данные при старте приложения

## Технологии

- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- H2 Database
- Bean Validation
- springdoc-openapi
- Maven Wrapper

## Как запустить проект

### Важно

Проект использует Spring Boot 3, поэтому нужен именно `JDK 17`.

Проверьте версию Java:

```powershell
java -version
```

Если у вас вывод начинается с `1.8`, как `java version "1.8.0_51"`, сначала установите JDK 17 и настройте `JAVA_HOME`.

### Запуск на Windows

Глобально устанавливать Maven не нужно, в проект уже добавлен Maven Wrapper.

Если хотите сначала автоматически подготовить Java и зависимости, используйте установщик:

```cmd
install -r requirements
```

В PowerShell та же команда запускается так:

```powershell
.\install.cmd -r requirements
```

Откройте PowerShell в папке проекта и выполните:

```powershell
.\mvnw.cmd spring-boot:run
```

Если `JAVA_HOME` и `PATH` еще не настроены, можно использовать helper-скрипт:

```powershell
.\run-java17.cmd
```

Если JDK 17 еще не установлен, команда установки через `winget`:

```powershell
winget install -e --id EclipseAdoptium.Temurin.17.JDK
```

### Запуск на Linux / macOS

```bash
./mvnw spring-boot:run
```

После запуска приложение будет доступно по адресу:

```text
http://localhost:8080
```

## Полезные ссылки

- Главная страница: `http://localhost:8080/index.html`
- Клиентская страница: `http://localhost:8080/client.html`
- Админ-панель: `http://localhost:8080/admin.html`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Альтернативный адрес Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- H2 Console: `http://localhost:8080/h2-console`
- Системные требования для запуска на другом компьютере: `REQUIREMENTS.md`

## H2 Console

Сначала обязательно запустите приложение, иначе H2 Console не подключится к базе.

Откройте:

```text
http://localhost:8080/h2-console
```

Введите такие настройки:

- `Driver Class`: `org.h2.Driver`
- `JDBC URL`: `jdbc:h2:mem:minishopdb`
- `User Name`: `sa`
- `Password`: оставить пустым

Если у вас в форме стоит:

```text
jdbc:h2:tcp://localhost/~/test
```

это неправильный URL для этого проекта. Он пытается подключиться к отдельному H2 TCP server на `localhost`, а у нас база запускается внутри Spring Boot как in-memory база.

Поэтому нужно просто заменить URL на:

```text
jdbc:h2:mem:minishopdb
```

Если появляется ошибка подключения:

- убедитесь, что приложение уже запущено
- убедитесь, что URL именно `jdbc:h2:mem:minishopdb`
- логин должен быть `sa`
- пароль пустой

## Структура базы данных

В приложении создаются 2 основные таблицы:

- `products`
- `orders`

База создается автоматически через JPA/Hibernate при запуске приложения.

### Таблица `products`

Хранит товары магазина.

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | `BIGINT` | Первичный ключ, идентификатор товара |
| `name` | `VARCHAR(255)` | Название товара |
| `description` | `VARCHAR(1500)` | Описание товара |
| `price` | `DECIMAL(12,2)` | Цена товара |
| `category` | `VARCHAR(255)` | Категория товара |
| `quantity` | `INTEGER` | Количество на складе |
| `available` | `BOOLEAN` | Доступен ли товар для заказа |

### Таблица `orders`

Хранит оформленные заказы.

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | `BIGINT` | Первичный ключ, идентификатор заказа |
| `customer_name` | `VARCHAR(255)` | Имя клиента |
| `customer_phone` | `VARCHAR(255)` | Телефон клиента |
| `product_id` | `BIGINT` | ID заказанного товара |
| `product_name` | `VARCHAR(255)` | Название товара на момент заказа |
| `quantity` | `INTEGER` | Количество товара в заказе |
| `total_price` | `DECIMAL(12,2)` | Общая стоимость заказа |
| `status` | `VARCHAR(255)` | Статус заказа: `NEW`, `PROCESSING`, `COMPLETED`, `CANCELED` |
| `created_at` | `TIMESTAMP` | Дата и время создания заказа |

### Особенность структуры

- В таблице `orders` нет внешнего ключа на таблицу `products`.
- Вместо связи сохраняются поля `product_id` и `product_name`.
- Это сделано специально для простой учебной лабораторной работы.

## Что делает каждый Java файл

### Корневой класс

- `MiniShopApplication.java` - главный класс Spring Boot, с него запускается все приложение.

### Пакет `config`

- `OpenApiConfig.java` - настраивает Swagger / OpenAPI и задает название и описание API.
- `DataLoader.java` - добавляет тестовые товары в базу при старте приложения.

### Пакет `model`

- `Product.java` - сущность товара, из нее создается таблица `products`.
- `Order.java` - сущность заказа, из нее создается таблица `orders`.
- `OrderStatus.java` - перечисление возможных статусов заказа: `NEW`, `PROCESSING`, `COMPLETED`, `CANCELED`.

### Пакет `dto`

- `ProductRequest.java` - DTO для создания и обновления товара, содержит поля запроса и валидацию.
- `OrderRequest.java` - DTO для оформления заказа, содержит данные клиента, id товара и количество.
- `OrderStatusUpdateRequest.java` - DTO для изменения статуса заказа.

### Пакет `repository`

- `ProductRepository.java` - репозиторий Spring Data JPA для работы с товарами в базе данных.
- `OrderRepository.java` - репозиторий Spring Data JPA для работы с заказами в базе данных.

### Пакет `service`

- `ProductService.java` - бизнес-логика для товаров: получение списка, поиск, фильтрация, сортировка, создание, обновление и удаление.
- `OrderService.java` - бизнес-логика для заказов: создание заказа, уменьшение остатка товара, проверка количества, смена статуса и удаление.

### Пакет `controller`

- `ProductController.java` - REST-контроллер для API товаров: `GET`, `POST`, `PUT`, `DELETE`.
- `OrderController.java` - REST-контроллер для API заказов: получение, создание, изменение статуса и удаление.

### Пакет `exception`

- `ResourceNotFoundException.java` - исключение для ситуации, когда товар или заказ не найден.
- `InsufficientProductQuantityException.java` - исключение для ситуации, когда товара недостаточно для оформления заказа.
- `BadRequestException.java` - исключение для некорректных запросов, например если товар недоступен.
- `ApiErrorResponse.java` - класс структуры ответа с ошибкой: статус, сообщение, путь и ошибки валидации.
- `GlobalExceptionHandler.java` - глобальный обработчик исключений, который превращает ошибки приложения в понятные JSON-ответы.

## REST API

### Товары

- `GET /api/products` - получить все товары
- `GET /api/products/{id}` - получить товар по id
- `POST /api/products` - создать товар
- `PUT /api/products/{id}` - обновить товар
- `DELETE /api/products/{id}` - удалить товар

Дополнительные параметры для `GET /api/products`:

- `name` - поиск по названию
- `category` - фильтр по категории
- `sort=asc` - сортировка по цене по возрастанию
- `sort=desc` - сортировка по цене по убыванию

Примеры:

- `GET /api/products?name=ноут`
- `GET /api/products?category=Аксессуары`
- `GET /api/products?sort=asc`
- `GET /api/products?name=мышь&category=Аксессуары&sort=desc`

### Заказы

- `GET /api/orders` - получить все заказы
- `GET /api/orders/{id}` - получить заказ по id
- `POST /api/orders` - создать заказ
- `PUT /api/orders/{id}/status` - изменить статус заказа
- `DELETE /api/orders/{id}` - удалить заказ

## Примеры JSON для POST и PUT

### Создание товара

`POST /api/products`

```json
{
  "name": "Веб-камера",
  "description": "USB веб-камера для онлайн-занятий",
  "price": 199.99,
  "category": "Аксессуары",
  "quantity": 8,
  "available": true
}
```

### Обновление товара

`PUT /api/products/1`

```json
{
  "name": "Ноутбук Acer",
  "description": "Ноутбук для учебы и офиса",
  "price": 3999.99,
  "category": "Компьютеры",
  "quantity": 4,
  "available": true
}
```

### Создание заказа

`POST /api/orders`

```json
{
  "customerName": "Иван Иванов",
  "customerPhone": "+375291112233",
  "productId": 1,
  "quantity": 2
}
```

### Изменение статуса заказа

`PUT /api/orders/1/status`

```json
{
  "status": "PROCESSING"
}
```

Допустимые статусы заказа:

- `NEW`
- `PROCESSING`
- `COMPLETED`
- `CANCELED`

## Как проверить CRUD через Postman

### Товары

1. Выполните `GET http://localhost:8080/api/products` и убедитесь, что вернулись тестовые товары.
2. Выполните `POST http://localhost:8080/api/products` с JSON из примера выше.
3. Выполните `GET http://localhost:8080/api/products/{id}` для созданного товара.
4. Выполните `PUT http://localhost:8080/api/products/{id}` и измените поля товара.
5. Выполните `DELETE http://localhost:8080/api/products/{id}`.

### Заказы

1. Выполните `POST http://localhost:8080/api/orders` с JSON заказа.
2. Проверьте `GET http://localhost:8080/api/orders`.
3. Проверьте, что у соответствующего товара уменьшилось поле `quantity`.
4. Выполните `PUT http://localhost:8080/api/orders/{id}/status`.
5. Выполните `DELETE http://localhost:8080/api/orders/{id}`.

### Проверка ошибок

Попробуйте следующие сценарии:

- запросить несуществующий товар: `GET /api/products/999`
- заказать количество больше остатка
- отправить пустые или некорректные поля в `POST` или `PUT`

## Swagger

Чтобы открыть Swagger UI:

1. Запустите приложение.
2. Перейдите по адресу:

```text
http://localhost:8080/swagger-ui.html
```

или:

```text
http://localhost:8080/swagger-ui/index.html
```

## Тестовые данные при старте

При первом запуске автоматически добавляются товары:

- Ноутбук
- Мышь
- Клавиатура
- Монитор
- Наушники
