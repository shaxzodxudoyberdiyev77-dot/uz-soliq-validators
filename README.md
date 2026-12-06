# uz-soliq-validators

Zero-dependency validation and parsing library for Uzbekistan tax and banking identifiers in **JavaScript (ESM)**, **Python**, and **1C:Enterprise 8.3 (BSL)**.

## Supported Identifiers

| Identifier | Length | Validated Rules |
| --- | --- | --- |
| **PINFL (JShShIR)** | 14 digits | Century & gender code (`1..6`), valid calendar DOB (incl. leap year), ICAO `7-3-1` mod-10 check digit |
| **INN (STIR)** | 9 digits | Strict 9-digit format check, rejects uniform digits (`111111111`, `000000000`) *(see note below)* |
| **MXIK (IKPU)** | 17 digits | Strict 17-digit format + segmentation (`group`, `class`, `position`, `subposition`, `brand`, `attribute`) |
| **MFO** | 5 digits | Strict 5-digit bank branch code (`!= 00000`) |
| **Bank Account** | 20 digits | Strict 20-digit format + parsing of balance account, currency code, control key, client code |

> **Note on 9-digit INN (STIR):** The State Tax Committee of Uzbekistan does not publish a public offline check-digit formula for 9-digit corporate INNs, so `validateInn` enforces structural format validation while authoritative entity verification must be done via `my.soliq.uz` / `registr.stat.uz`.

---

## Usage

### JavaScript (Node.js 18+)

```js
import { parsePinfl, validateInn, parseMxik, parseBankAccount } from "./js/index.js";

console.log(parsePinfl("31505921010014"));
// { valid: true, gender: "male", birthDate: "1992-05-15", regionCode: "101" }

console.log(validateInn("300000001")); // true
console.log(parseMxik("01234567890123456"));
console.log(parseBankAccount("20208000100000001001"));
```

Run tests:

```bash
npm test
```

### Python 3.9+

```python
from python.uz_soliq_validators import parse_pinfl, validate_inn, parse_mxik

print(parse_pinfl("31505921010014"))
print(validate_inn("300000001"))
print(parse_mxik("01234567890123456"))
```

Run tests:

```bash
python -m unittest discover -s python
```

### 1C:Enterprise 8.3 (BSL)

Copy `bsl/UzSoliqValidators.bsl` into a common module (e.g. `ПроверкаРеквизитовУЗ`):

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
