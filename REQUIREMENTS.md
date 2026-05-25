# Требования для запуска проекта

Этот файл описывает, что нужно установить и проверить, чтобы проект можно было запустить на другом компьютере.

## Что уже есть в проекте

- Maven Wrapper уже добавлен
- все Java-библиотеки описаны в `pom.xml`
- отдельная установка Maven не требуется
- отдельная установка базы данных не требуется

## Обязательные требования

### 1. Java

Нужен:

- `JDK 17`

Проверка версии:

```bash
java -version
```

Если версия ниже 17, проект не запустится.

### 2. Интернет при первом запуске

При первом запуске Maven Wrapper скачает зависимости из интернета.

### 3. Свободный порт

Нужен свободный порт:

- `8080`

Если порт занят, приложение не сможет запуститься.

### 4. Браузер

Нужен любой современный браузер для открытия:

- клиентской страницы
- админ-панели
- Swagger UI
- H2 Console

## Что не нужно устанавливать

- Maven
- MySQL / PostgreSQL / Oracle
- Docker
- Tomcat отдельно

## База данных

В проекте используется:

- `H2 Database`
- режим `in-memory`

Это значит:

- база создается автоматически при запуске
- внешний сервер БД не нужен
- после остановки приложения данные очищаются

## Запуск на Windows

### Подготовка одной командой

Если вы находитесь в папке проекта и используете `cmd`, можно выполнить:

```cmd
install -r requirements
```

Если вы используете PowerShell, выполните:

```powershell
.\install.cmd -r requirements
```

Эта команда:

- находит `JDK 17` или скачивает локальную копию
- настраивает `JAVA_HOME` для текущего запуска
- скачивает Maven-зависимости
- проверяет, что проект собирается

### Вариант 1. Если Java 17 уже настроена

```powershell
.\mvnw.cmd spring-boot:run
```

### Вариант 2. Если JDK 17 установлена, но `JAVA_HOME` еще не настроен

```powershell
.\run-java17.cmd
```

## Запуск на Linux / macOS

```bash
./mvnw spring-boot:run
```

## Если Java 17 еще не установлена

### Windows

Удобный вариант через `winget`:

```powershell
winget install -e --id EclipseAdoptium.Temurin.17.JDK
```

### Linux / macOS

Можно установить любой совместимый `JDK 17`, например Temurin, OpenJDK или Oracle JDK.

## После запуска будут доступны

- `http://localhost:8080/index.html`
- `http://localhost:8080/client.html`
- `http://localhost:8080/admin.html`
- `http://localhost:8080/swagger-ui.html`
- `http://localhost:8080/swagger-ui/index.html`
- `http://localhost:8080/h2-console`

## Настройки H2 Console

Используйте такие параметры:

- `Driver Class`: `org.h2.Driver`
- `JDBC URL`: `jdbc:h2:mem:minishopdb`
- `User Name`: `sa`
- `Password`: пустой

## Минимальный чек-лист перед запуском на другом компьютере

1. Установить `JDK 17`.
2. Скопировать или клонировать проект.
3. Открыть папку проекта в терминале.
4. Выполнить `.\mvnw.cmd spring-boot:run` на Windows или `./mvnw spring-boot:run` на Linux/macOS.
5. Открыть `http://localhost:8080/index.html`.
