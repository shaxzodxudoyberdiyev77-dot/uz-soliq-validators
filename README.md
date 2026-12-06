# uz-soliq-validators

[![CI](https://github.com/shaxzodxudoyberdiyev77-dot/uz-soliq-validators/actions/workflows/ci.yml/badge.svg)](https://github.com/shaxzodxudoyberdiyev77-dot/uz-soliq-validators/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency validation and parsing library for **Uzbekistan** tax and banking identifiers in **JavaScript (ESM)**, **Python**, and **1C:Enterprise 8.3 (BSL)**.

**Live Demo:** https://shaxzodxudoyberdiyev77-dot.github.io/uz-soliq-validators/

---

- **English:** Validate and parse Uzbekistan **PINFL (JShShIR)** (`7-3-1` checksum, birth date, gender), **INN (STIR)**, **MXIK (IKPU)**, **MFO**, and 20-digit **Bank Accounts**.
- **Русский:** Проверка **ПИНФЛ (ЖШШИР)** по контрольной цифре (алгоритм ИКАО `7-3-1`, дата рождения и пол), **ИНН (СТИР)** 9 цифр, **МХИК (ИКПУ)** 17 цифр, **МФО** и 20-значного **расчетного счета** для **1С:Предприятие 8.3 (BSL)**, Python и JS.
- **O'zbekcha:** O'zbekiston **PINFL (JShShIR)** nazorat raqamini tekshirish va tug'ilgan sana / jinsni ajratish, **STIR (INN)**, **MXIK (IKPU)**, **MFO** hamda 20 xonali **hisob raqam** validatorlari (**1C BSL**, JS, Python).

---

## Quick Install

- **Browser (no install):** Open https://shaxzodxudoyberdiyev77-dot.github.io/uz-soliq-validators/
- **Node.js / JavaScript:**
  ```bash
  npm install git+https://github.com/shaxzodxudoyberdiyev77-dot/uz-soliq-validators.git
  ```
- **Python (`pip`):**
  ```bash
  pip install git+https://github.com/shaxzodxudoyberdiyev77-dot/uz-soliq-validators.git
  ```
- **1C:Enterprise 8.3 (`BSL`):** Download [`bsl/UzSoliqValidators.bsl`](bsl/UzSoliqValidators.bsl) directly:
  ```powershell
  irm https://raw.githubusercontent.com/shaxzodxudoyberdiyev77-dot/uz-soliq-validators/main/bsl/UzSoliqValidators.bsl -OutFile UzSoliqValidators.bsl
  ```
- **ZIP Archive:** Download from [Latest Release](https://github.com/shaxzodxudoyberdiyev77-dot/uz-soliq-validators/releases/latest)

---

## Supported Identifiers

| Identifier | Length | Validated Rules |
| --- | --- | --- |
| **PINFL (JShShIR / ПИНФЛ)** | 14 digits | Century & gender code (`1..6`), valid calendar DOB (incl. leap year), ICAO `7-3-1` mod-10 check digit |
| **INN (STIR / ИНН)** | 9 digits | Strict 9-digit format check, rejects uniform digits (`111111111`, `000000000`) *(see note)* |
| **MXIK (IKPU / МХИК)** | 17 digits | Strict 17-digit format + segmentation (`group`, `class`, `position`, `subposition`, `brand`, `attribute`) |
| **MFO (МФО)** | 5 digits | Strict 5-digit bank branch code (`!= 00000`) |
| **Bank Account (Р/С)** | 20 digits | Strict 20-digit format + parsing of balance account, currency code, control key, client code |

> **Note on 9-digit INN (STIR):** The State Tax Committee of Uzbekistan does not publish an offline check-digit formula for 9-digit corporate INNs, so `validateInn` enforces structural format validation while authoritative entity verification must be done via `my.soliq.uz` / `registr.stat.uz`.

---

## Usage

### JavaScript (Node.js 18+)

```js
import { parsePinfl, validateInn, parseMxik, parseBankAccount } from "uz-soliq-validators";

console.log(parsePinfl("31505921010014"));
// { valid: true, gender: "male", birthDate: "1992-05-15", regionCode: "101" }

console.log(validateInn("300000001")); // true
console.log(parseMxik("01234567890123456"));
console.log(parseBankAccount("20208000100000001001"));
```

Run tests locally:

```bash
npm test
```

### Python 3.9+

```python
from uz_soliq_validators import parse_pinfl, validate_inn, parse_mxik

print(parse_pinfl("31505921010014"))
print(validate_inn("300000001"))
print(parse_mxik("01234567890123456"))
```

Run tests locally:

```bash
python -m unittest discover -s python
```

### 1C:Enterprise 8.3 (BSL)

Copy [`bsl/UzSoliqValidators.bsl`](bsl/UzSoliqValidators.bsl) into a Common Module (e.g. `ПроверкаРеквизитовУЗ`):

```bsl
Результат = ПроверкаРеквизитовУЗ.РазобратьПИНФЛ("31505921010014");
Если Результат.Корректен Тогда
    Сообщить("Дата рождения: " + Результат.ДатаРождения + ", Пол: " + Результат.Пол);
КонецЕсли;

Если НЕ ПроверкаРеквизитовУЗ.ПроверитьИНН(Контрагент.ИНН) Тогда
    ВызватьИсключение "ИНН должен содержать 9 цифр.";
КонецЕсли;
```

## License

MIT
