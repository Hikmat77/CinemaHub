# 🎬 CinemaHub

Системаи шабакаи кинотеатрҳо: сеанс, брон, пардохт, билет, бар ва ҳисобот барои чанд филиал. Backend, REST API.

**133 endpoint · 7 нақш · 39 entity · Clean Architecture**

## ⭐ Чӣ моро фарқ мекунонад

| Функсия | Чӣ мекунад |
|---|---|
| **«Ҳамроҳ»** | Дӯстон дар як хона барои сеанс овоз медиҳанд, ҳар кас ҳаққи худро месупорад |
| **«Сеанси мардумӣ»** | Мизоҷон сеанс пешниҳод мекунанд ва пул ҷамъ мекунанд. Одам ҷамъ шуд, сеанс худкор кушода мешавад. Не, пули ҳама бармегардад |
| **Бозори билет** | Билети нолозимро ба дигарон фурӯхтан мумкин, на гаронтар аз маблағи додашуда. Коди кӯҳна бекор мешавад |
| **Ҷойҳои беҳтарин** | Система ҷойҳои паҳлуи ҳам ва наздики марказро худаш меёбад |
| **Тахфифи худкор** | Сеанси нимхолӣ 2 соат пеш аз оғоз 20% арзон мешавад |
| **Тавсияи шахсӣ** | Филмҳо аз рӯи жанрҳое, ки мизоҷ дидааст |

## 🛠 Технологияҳо

.NET 10 · ASP.NET Core Web API · PostgreSQL 18 · EF Core · Dapper · ASP.NET Identity + JWT · FluentValidation · Quartz · Redis · MailKit · Docker · Swagger

## 🏗 Сохтор

```
Domain          Entity, enum, нақшҳо
Application     Service, DTO, validator, contract
Infrastructure  EF Core, Repository, job, email, кэш
WebAPI          Controller, middleware, танзимот
```

Модулҳо бо ҳам тавассути contract гап мезананд (`IPaymentFlow`, `IBookingFlow`, `ITicketFlow`), на мустақим.

## 🔒 Қоидаҳое, ки ҳеҷ гоҳ намешиканад

- **Як ҷой ба ду нафар фурӯхта намешавад:** индекси уникалӣ дар база
- **Пардохт ва билет якҷоянд:** як transaction, ё ҳарду, ё ҳеҷ кадом
- **Пул аз маблағи додашуда зиёд барнамегардад**
- **Корманд танҳо филиали худро идора мекунад**

## 🚀 Дар компютер

Лозим: .NET 10 SDK, PostgreSQL.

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

Парол ақаллан 8 аломат, ҳарфи калону хурд ва рақам дорад.

## 🐳 Бо Docker

`.env.example`-ро ба `.env` нусха кунед, қиматҳоро пур кунед, баъд:

```
docker compose up --build
```

Swagger: http://localhost:8080/swagger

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
