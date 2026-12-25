# 🎬 CinemaHub

Системаи шабакаи кинотеатрҳо: сеанс, брон, пардохт, билет, бар ва ҳисобот барои чанд филиал. Backend (REST API) ва сайт.

**133 endpoint · 7 нақш · 39 entity · Clean Architecture**

## ▶️ Бо як фармон

Лозим: танҳо [Docker Desktop](https://www.docker.com/products/docker-desktop) (Windows). Онро кушоед, баъд:

```
git clone https://github.com/Hikmat77/CinemaHub.git
cd CinemaHub
powershell -ExecutionPolicy Bypass -File start.ps1
```

Скрипт худаш `.env`-ро бо калидҳои тасодуфӣ месозад, порти холиро меёбад, база, backend ва сайтро ба кор меандозад ва сайтро дар браузер мекушояд. Бори аввал чанд дақиқа мегирад. Суроғаҳо ва пароли корбарони намоишӣ дар охир дар терминал мебароянд.

Қатъ кардан: `docker compose stop`. Аз нав: ҳамон `start.ps1`.

## ⭐ Чӣ моро фарқ мекунонад

| Функсия | Чӣ мекунад |
|---|---|
| **«Ҳамроҳ»** | Дӯстон дар як хона барои сеанс овоз медиҳанд, ҳар кас ҳаққи худро месупорад |
| **«Сеанси мардумӣ»** | Мизоҷон сеанс пешниҳод мекунанд ва пул ҷамъ мекунанд. Одам ҷамъ шуд, сеанс худкор кушода мешавад. Не, пули ҳама бармегардад |
| **Бозори билет** | Билети нолозимро ба дигарон фурӯхтан мумкин, на гаронтар аз маблағи додашуда. Коди кӯҳна бекор мешавад |
| **Ҷойҳои беҳтарин** | Система ҷойҳои паҳлуи ҳам ва наздики марказро худаш меёбад |
| **Тахфифи худкор** | Сеанси нимхолӣ 2 соат пеш аз оғоз 20% арзон мешавад |
| **Тавсияи шахсӣ** | Филмҳо аз рӯи жанрҳое, ки мизоҷ дидааст |
| **Толори зинда** | Дар сайт ҷойҳои гирифташуда дар ҳамон лаҳза сурх мешаванд, дар нақша ва дар толори 3D |

## 🛠 Технологияҳо

**Backend:** .NET 10 · ASP.NET Core Web API · PostgreSQL 18 · EF Core · Dapper · ASP.NET Identity + JWT · FluentValidation · Quartz · Redis · MailKit · Docker · Swagger

**Сайт:** React 19 · TypeScript · Vite · Tailwind CSS · Three.js · GSAP

## 🏗 Сохтор

```
Domain          Entity, enum, нақшҳо
Application     Service, DTO, validator, contract
Infrastructure  EF Core, Repository, job, email, кэш
WebAPI          Controller, middleware, танзимот
frontend        Сайт: мизоҷ, кассир, назоратчӣ, бармен, админ
```

Модулҳо бо ҳам тавассути contract гап мезананд (`IPaymentFlow`, `IBookingFlow`, `ITicketFlow`), на мустақим.

## 🔒 Қоидаҳое, ки ҳеҷ гоҳ намешиканад

- **Як ҷой ба ду нафар фурӯхта намешавад:** индекси уникалӣ дар база
- **Пардохт ва билет якҷоянд:** як transaction, ё ҳарду, ё ҳеҷ кадом
- **Пул аз маблағи додашуда зиёд барнамегардад**
- **Корманд танҳо филиали худро идора мекунад**

## 🚀 Бе Docker

Лозим: .NET 10 SDK, PostgreSQL, Node.js 22+.

```
git clone https://github.com/Hikmat77/CinemaHub.git
cd CinemaHub/WebAPI
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Port=5432;Database=cinemahub;Username=postgres;Password=<парол>"
dotnet user-secrets set "Jwt:Key" "<матни тасодуфии 32+ аломат>"
dotnet user-secrets set "Seed:AdminPassword" "<парол>"
dotnet user-secrets set "Seed:DemoData" "true"
dotnet user-secrets set "Seed:DemoPassword" "<парол>"
cd ..
dotnet ef database update -p Infrastructure -s WebAPI
dotnet run --project WebAPI --launch-profile http
```

Swagger: http://localhost:5057/swagger

Сайт, дар терминали дуюм:

```
cd frontend
npm install
npm run dev
```

Сайт: http://localhost:3000. Агар порт банд бошад: `npm run dev -- --port 5173`

Парол ақаллан 8 аломат, ҳарфи калону хурд ва рақам дорад.

## 🐳 Docker бе скрипт (Mac, Linux)

`.env.example`-ро ба `.env` нусха кунед, қиматҳоро пур кунед, баъд:

```
docker compose up --build
```

Сайт: http://localhost:3000 · Swagger: http://localhost:8080/swagger

Портҳо дар `.env`: `SITE_PORT` ва `PORT`.

## 👤 Корбарони намоишӣ

Вақте `Seed:DemoData = true`, 3 шаҳр, 4 кинотеатр, 15 филм, залҳо, сеансҳои 3 рӯз ва инҳо сохта мешаванд:

| Email | Нақш |
|---|---|
| `admin@demo.cinemahub.tj` | Admin |
| `manager@demo.cinemahub.tj` | Manager |
| `cashier@demo.cinemahub.tj` | Cashier |
| `controller@demo.cinemahub.tj` | Controller |
| `customer1` … `customer4` `@demo.cinemahub.tj` | Customer |

Пардохт тестист: корт танҳо `"ok"` ё `"fail"`. Рақами корти ҳақиқӣ қабул намешавад.

## 👥 Гурӯҳ

| Кӣ | Модулҳо |
|---|---|
| **Hikmat** (Team Lead) | Сохтор, auth, корбарон, кормандон, сменаҳо, огоҳиномаҳо, тавсия, Docker |
| **Abduvali** | Жанр, кинотеатр, филм, отзыв |
| **Muhammad** | Сеанс, нарх, «Сеанси мардумӣ», промокод, бонус, рӯйхати интизорӣ |
| **Muhammad Ismatov** | Зал, ҷой, брон, «Ҳамроҳ», касса |
| **Saad** | Пардохт, билет, бозори билет, ҳисобот, бар |

Softclub.tj, 2026
