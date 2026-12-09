# YouTube: Quitar Pinyin de Subtítulos

Userscript para eliminar el **pinyin** de los subtítulos chinos de YouTube, pensado para usar junto con la extensión **Language Reactor**.

## Qué hace

Cuando un vídeo de YouTube tiene subtítulos en chino con pinyin intercalado (por ejemplo `你好 nǐ hǎo`), este script limpia el texto antes de que Language Reactor lo lea, dejando **solo los caracteres chinos** (`你好`).

También limpia la **traducción automática** que genera Language Reactor, eliminando pinyin residual como `hézi shénme`, `Qíshí`, `dǎ`, etc.

### Ejemplo

**Antes:**
```
你好 nǐ hǎo
```

**Después:**
```
你好
```

**Traducción antes:**
```
hézi shénme ¿Qué hay dentro de esta caja?
```

**Traducción después:**
```
¿Qué hay dentro de esta caja?
```

## Requisitos

- **Navegador:** Firefox, Zen Browser, Chrome o Edge.
- **Gestor de userscripts:** [Tampermonkey](https://www.tampermonkey.net/) o [Violentmonkey](https://violentmonkey.github.io/).
- **Extensión:** [Language Reactor](https://www.languagereactor.com/) (para ver los subtítulos limpios).

## Instalación

1. Instala **Tampermonkey** o **Violentmonkey** en tu navegador.
2. Haz clic en el archivo [`youtube_quitar_pinyin.user.js`](youtube_quitar_pinyin.user.js) o cópialo.
3. Tampermonkey detectará el script y te pedirá confirmar la instalación.
4. Abre un vídeo de YouTube con subtítulos en chino.

## Cómo funciona

El script intercepta las peticiones XHR a `/api/timedtext` de YouTube (donde carga los subtítulos) y limpia la respuesta antes de que la procese Language Reactor.

### Lógica de limpieza

**Subtítulos en chino (fuente):**
- Elimina todo texto latino (pinyin) de las líneas que contienen caracteres CJK.
- Elimina líneas que son solo pinyin (sin caracteres chinos).
- Elimina comillas y paréntesis vacíos que quedan tras borrar el pinyin.
- Elimina signos de interrogación huérfanos al inicio de la línea.

**Traducciones:**
- Detecta y elimina pinyin con tonos específicos del chino (macron `ā`, caron `ǎ`, grave `à`, etc.) sin tocar acentos españoles (`á`, `é`, `í`, `ó`, `ú`, `ñ`).
- Valida si una palabra es pinyin real usando un diccionario de sílabas pinyin (evita borrar palabras españolas como `mamá`, `papás`, `sí`, `más`).
- Elimina secuencias de pinyin al inicio de frase (`Qíshí En realidad...` → `En realidad...`).
- Elimina pinyin sin tonos al inicio antes de una frase en mayúsculas (`de Es una...` → `Es una...`).
- Respeta palabras españolas del diccionario `SPANISH_KEEP`.

## Configuración

No necesita configuración. El script se activa automáticamente en todos los vídeos de YouTube.

Si quieres desactivarlo temporalmente, usa el interruptor de Tampermonkey en la barra de herramientas.

## Límites conocidos

- Solo funciona en **youtube.com** (no en Netflix ni otras plataformas).
- El pinyin sin tonos en medio de una frase puede no detectarse (el algoritmo prioriza no borrar palabras españolas legítimas).
- Si YouTube cambia la URL de sus subtítulos (`/api/timedtext`), el script dejará de funcionar hasta actualizarse.
- Language Reactor debe estar instalado para ver los subtítulos; este script solo limpia los datos antes de que LR los lea.

## Archivos

| Archivo | Descripción |
|---|---|
| `youtube_quitar_pinyin.user.js` | El userscript principal |

## Licencia

MIT
