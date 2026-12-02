# PROF ID

PROF ID — барлық мамандық иелеріне арналған кәсіби құжаттарды цифрлық сақтау, басқару және тексеру платформасы.

## Қолданылатын технологиялар
- React + Vite — интерфейс
- Cloudflare Pages — жариялау
- Cloudflare Pages Functions — API (келесі кезең)
- Cloudflare D1 — пайдаланушылар мен құжаттар метадеректері (келесі кезең)
- Cloudflare R2 — PDF және суреттерді сақтау (келесі кезең)

## Жергілікті іске қосу
```bash
npm install
npm run dev
```

## Cloudflare Pages параметрлері
- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`

> Қазіргі commit — интерфейстің бастапқы MVP нұсқасы. Құжаттар әзірше осы браузерде сақталады. Нақты көппайдаланушылық сақтау мен қауіпсіз кіру D1/R2 және авторизация қосылғаннан кейін іске қосылады.