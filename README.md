# Aleksei Zakharkin — portfolio

Статический сайт-портфолио Middle Frontend Developer. **RU / EN**, переключатель в шапке (клавиша `L`).

**Прод:** [camber-family.online](https://camber-family.online)

## Запуск

```bash
cd portfolio
python3 -m http.server 5173
```

Открой http://127.0.0.1:5173/

## Деплой (GitHub Actions)

Пуш в `main` → rsync на VPS в `/var/www/camber-family/`.

Секреты репозитория:

- `SSH_HOST` — IP сервера
- `SSH_USER` — пользователь SSH (`root`)
- `SSH_PRIVATE_KEY` — приватный ключ деплоя

## Фичи

- i18n с View Transitions / fade
- progress bar, spotlight на hero, magnetic CTA
- lightbox экранов, подсветка стека по наведению
- статус «открыт к офферам», часы MSK

## Контакты

- Email: camber62@mail.ru
- Telegram: [@camber62](https://t.me/camber62)
- База: Рязань, remote
