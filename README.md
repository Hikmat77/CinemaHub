# 🎬 CinemaHub

Системаи шабакаи кинотеатрҳо: сеанс, брон, пардохт, билет, бар ва ҳисобот барои чанд филиал. Backend (REST API) ва сайт.

**133 endpoint · 7 нақш · 39 entity · Clean Architecture**

## ▶️ Чӣ тавр ба кор андохтан

Лозим: Windows 10/11 (64-bit) ва [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0). Дигар ҳеҷ чиз.

```
git clone https://github.com/Hikmat77/CinemaHub.git
cd CinemaHub
dotnet run
```

Сайт худаш дар браузер кушода мешавад. Даромадан: `customer1@demo.cinemahub.tj`, парол `Cinema2026`. Қатъ кардан: **Ctrl + C**.

PostgreSQL, Node.js, Docker ва танзимот лозим нестанд: агар база танзим нашуда бошад, барнома PostgreSQL 18-и худро (`WebAPI/Local`) ба кор меандозад, ҷадвалҳо ва маълумоти намоиширо худаш месозад. Маълумот дар `C:\ProgramData\CinemaHub` нигоҳ дошта мешавад.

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

## 🚀 Бо PostgreSQL-и худ

Лозим: .NET 10 SDK, PostgreSQL.

```
cd WebAPI
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Port=5432;Database=cinemahub;Username=postgres;Password=<парол>"
dotnet user-secrets set "Jwt:Key" "<матни тасодуфии 32+ аломат>"
cd ..
dotnet run
```

Ҷадвалҳо ҳангоми оғоз худашон сохта мешаванд. Сайт: http://localhost:5057 · Swagger: http://localhost:5057/swagger

## 🎨 Тағйир додани сайт

Лозим: Node.js 22+. Backend кор карда истад, баъд дар терминали дуюм:

```
cd frontend
npm install
npm run dev
```

Сайт: http://localhost:3000. Агар порт банд бошад: `npm run dev -- --port 5173`

Баъди тағйир `npm run build` кунед ва дохили `frontend/dist`-ро ба `WebAPI/wwwroot` нусха кунед.

## 🐳 Бо Docker

Дар Windows, вақте Docker Desktop кушода аст:

```
powershell -ExecutionPolicy Bypass -File start.ps1
```

Дар Mac ва Linux `.env.example`-ро ба `.env` нусха кунед, қиматҳоро пур кунед, баъд `docker compose up --build`.

Сайт: http://localhost:3000 · Swagger: http://localhost:8080/swagger. Портҳо дар `.env`: `SITE_PORT` ва `PORT`. Бори аввал образҳои Docker аз интернет гирифта мешаванд, бо интернети суст ин дароз мекашад.

## 👤 Корбарони намоишӣ

Ҳангоми оғоз 3 шаҳр, 4 кинотеатр, 15 филм, залҳо, сеансҳои 3 рӯз ва инҳо сохта мешаванд:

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
