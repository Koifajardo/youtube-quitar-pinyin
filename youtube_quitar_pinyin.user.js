// ==UserScript==
// @name         YouTube: quitar pinyin de subtitulos (para Language Reactor)
// @namespace    local.opencode
// @version      1.6
// @description  Elimina el pinyin de las pistas de subtitulos y de las traducciones de YouTube antes de que Language Reactor las lea.
// @match        *://*.youtube.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // Si algo falla, no rompemos YouTube.
  try {

  var CJK = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{2FA1F}\u{30000}-\u{323AF}]/u;
  var LATIN = /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF][A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF\u2019']*/g;
  var PINYIN_SPECIFIC = /[āēīōūǖǕǎěǐǒǔǚǙàèìòùǜǛńňǹḿ]/;
  var TONE_MARKS = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńňǹḿ]/;
  var TONE_MARKS_G = new RegExp(TONE_MARKS.source, 'g');
  var TONE_MAP = {
    'ā': 'a', 'á': 'a', 'ǎ': 'a', 'à': 'a',
    'ē': 'e', 'é': 'e', 'ě': 'e', 'è': 'e',
    'ī': 'i', 'í': 'i', 'ǐ': 'i', 'ì': 'i',
    'ō': 'o', 'ó': 'o', 'ǒ': 'o', 'ò': 'o',
    'ū': 'u', 'ú': 'u', 'ǔ': 'u', 'ù': 'u',
    'ǖ': 'v', 'ǘ': 'v', 'ǚ': 'v', 'ǜ': 'v', 'ü': 'v',
    'ń': 'n', 'ň': 'n', 'ǹ': 'n', 'ḿ': 'm'
  };

  var PINYIN_SYLLABLES = new Set((
    'a ai an ang ao ' +
    'ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ' +
    'ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo ' +
    'da dai dan dang dao de dei deng di dia dian diao die ding diu dong dou du duan dui dun duo ' +
    'e ei en eng er ' +
    'fa fan fang fei fen feng fo fou fu ' +
    'ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ' +
    'ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ' +
    'ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ' +
    'ka kai kan kang kao ke kei ken keng kong kou ku kua kuai kuan kuang kui kun kuo ' +
    'la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu long lou lu luan lun luo lv lve ' +
    'ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu ' +
    'na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nuan nuo nv nve ' +
    'o ou ' +
    'pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu ' +
    'qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ' +
    'ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo ' +
    'sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ' +
    'ta tai tan tang tao te teng ti tian tiao tie ting tong tou tu tuan tui tun tuo ' +
    'wa wai wan wang wei wen weng wo wu ' +
    'xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ' +
    'ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun ' +
    'za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo'
  ).trim().split(/\s+/));

  var SPANISH_KEEP = new Set((
    'mamá papá bebé día sé dé mí tú él sí más está están estás estoy estamos ' +
    'también después aquí así allí allá aún según qué cómo dónde cuál quién cuándo porqué ' +
    'música capítulo título café frío río mío tío mía tía vía país raíz oído baúl sonríe ríe guía envío lío ' +
    'fácil difícil útil móvil débil ágil fértil cárcel árbol azúcar líder carácter régimen jóvenes lápiz ' +
    'número público rápido último próximo único típico básico físico médico técnico político económica histórico artículo'
  ).trim().split(/\s+/));

  function stripOuterPunctuation(s) {
    return s
      .replace(/^[^A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+/, '')
      .replace(/[^A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+$/, '');
  }

  function punctuationOnly(s) {
    return s.replace(/[A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF\u2019']+/g, '');
  }

  function pinyinBase(s) {
    return s.toLowerCase().replace(TONE_MARKS_G, function (ch) {
      return TONE_MAP[ch] || ch;
    });
  }

  function isPinyinBase(base) {
    if (!base) return false;
    var n = base.length;
    var dp = new Array(n + 1);
    for (var i = 0; i <= n; i++) dp[i] = false;
    dp[0] = true;
    for (var i = 0; i < n; i++) {
      if (!dp[i]) continue;
      for (var j = i + 1; j <= Math.min(n, i + 6); j++) {
        if (PINYIN_SYLLABLES.has(base.slice(i, j))) dp[j] = true;
      }
    }
    return dp[n];
  }

  function isPinyinWord(raw) {
    var core = stripOuterPunctuation(raw);
    if (!core) return false;
    if (/[A-Z]/.test(core)) return false;
    if (!TONE_MARKS.test(core)) return false;
    var lower = core.toLowerCase();
    if (SPANISH_KEEP.has(lower)) return false;
    if (!isPinyinBase(pinyinBase(core))) return false;
    return true;
  }

  function isPinyinWordLoose(raw) {
    var core = stripOuterPunctuation(raw);
    if (!core) return false;
    if (/[A-Z]/.test(core)) {
      if (!/^[A-Z][^A-Z]*$/.test(core)) return false;
      if (!TONE_MARKS.test(core)) return false;
    }
    var lower = core.toLowerCase();
    if (SPANISH_KEEP.has(lower)) return false;
    return isPinyinBase(pinyinBase(core));
  }

  function isStrongPinyin(raw) {
    var core = stripOuterPunctuation(raw);
    if (!core) return false;
    if (!TONE_MARKS.test(core)) return false;
    if (/[A-Z]/.test(core) && !/^[A-Z][^A-Z]*$/.test(core)) return false;
    var lower = core.toLowerCase();
    if (SPANISH_KEEP.has(lower)) return false;
    return isPinyinBase(pinyinBase(core));
  }

  var logged = {};

  function cleanLine(line) {
    if (!CJK.test(line)) return '';
    var out = line
      .replace(LATIN, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
    out = out
      .replace(/[“"「『(《【]\s*[”"」』)》】]/g, '')
      .replace(/\s+([，。！？；：、])/g, '$1')
      .replace(/^[?？!！]+\s*/, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
    return out;
  }

  function cleanTranslationLine(line) {
    line = line.replace(/[“"「『(《【]([^”"」』)》】]{1,60})[”"」』)》】]/g, function (m, inner) {
      var words = inner.trim().split(/\s+/).filter(Boolean);
      if (words.length > 0 && words.every(isStrongPinyin)) return '';
      return m;
    });
    line = line.replace(/[^\s]+/g, function (tok) {
      return PINYIN_SPECIFIC.test(tok) ? punctuationOnly(tok) : tok;
    });
    var parts = line.split(/(\s+)/);
    var tokens = [];
    for (var i = 0; i < parts.length; i++) {
      if (parts[i] && !/^\s+$/.test(parts[i])) {
        tokens.push({ idx: i, raw: parts[i] });
      }
    }
    var remove = [];
    for (var r = 0; r < tokens.length; r++) remove[r] = false;
    var strongLeadEnd = 0;
    while (strongLeadEnd < tokens.length && isStrongPinyin(tokens[strongLeadEnd].raw)) strongLeadEnd++;
    if (strongLeadEnd > 0) {
      for (var sl = 0; sl < strongLeadEnd; sl++) remove[sl] = true;
    }
    var leadEnd = 0;
    while (leadEnd < tokens.length && isPinyinWordLoose(tokens[leadEnd].raw)) leadEnd++;
    if (leadEnd > 0 && leadEnd < tokens.length && /^[A-Z¿¡"“]/.test(tokens[leadEnd].raw)) {
      for (var l = 0; l < leadEnd; l++) remove[l] = true;
    }
    var last = tokens.length - 1;
    while (last > 0 && isPinyinWordLoose(tokens[last].raw) && tokens[last].raw.length <= 10) {
      if (!/[.!?。！？][”"』」)】]*$/.test(tokens[last - 1].raw)) break;
      remove[last] = true;
      last--;
    }
    var t = 0;
    while (t < tokens.length) {
      if (isPinyinWord(tokens[t].raw)) {
        var end = t;
        while (end < tokens.length && isPinyinWord(tokens[end].raw)) end++;
        var runLength = end - t;
        var atStart = t === 0;
        var atEnd = end === tokens.length;
        if (runLength >= 2 || atStart || atEnd) {
          for (var k = t; k < end; k++) remove[k] = true;
        }
        t = end;
      } else {
        t++;
      }
    }
    for (var q = 0; q < tokens.length; q++) {
      if (remove[q]) parts[tokens[q].idx] = punctuationOnly(tokens[q].raw);
    }
    line = parts.join('');
    return line
      .replace(/[“"「『(《【]\s*[”"」』)》】]/g, '')
      .replace(/^\s*[,;:，；：、]+\s*/, '')
      .replace(/[,;:，；：、]+\s*$/, '')
      .replace(/\s+([,.!?;:])/g, '$1')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  function cleanJson3(text, isTranslation) {
    if (!isTranslation && !CJK.test(text)) return text;
    var data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      return text;
    }
    if (!data || !Array.isArray(data.events)) return text;
    var changed = false;
    data.events = data.events.filter(function (ev) {
      if (Array.isArray(ev.segs)) {
        ev.segs = ev.segs.filter(function (seg) {
          if (typeof seg.utf8 !== 'string') return true;
          var cleaned = isTranslation ? cleanTranslationLine(seg.utf8) : cleanLine(seg.utf8);
          if (cleaned !== seg.utf8) {
            seg.utf8 = cleaned;
            changed = true;
          }
          return cleaned.length > 0;
        });
        if (ev.segs.length === 0) {
          changed = true;
          return false;
        }
      }
      return true;
    });
    return changed ? JSON.stringify(data) : text;
  }

  // Solo parcheamos XHR si realmente podemos hacerlo de forma segura.
  var page = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
  var proto = page.XMLHttpRequest.prototype;

  // Verificamos que open es una funcion y que podemos guardar la referencia original.
  if (typeof proto.open !== 'function') return;

  var origOpen = proto.open;

  proto.open = function (method, url) {
    // Solo interceptamos URLs de timedtext; todo lo demas pasa directo.
    var isTimedText = false;
    var isTranslation = false;
    try {
      isTimedText = typeof url === 'string' && url.indexOf('/api/timedtext') !== -1;
      isTranslation = isTimedText && /[?&]tlang=/.test(url);
    } catch (e) {
      // Si falla la lectura de la URL, no interceptamos nada.
    }

    if (isTimedText) {
      try {
        var xhr = this;
        var desc = Object.getOwnPropertyDescriptor(page.XMLHttpRequest.prototype, 'responseText');

        if (desc && typeof desc.get === 'function') {
          Object.defineProperty(xhr, 'responseText', {
            configurable: true,
            get: function () {
              // Si no esta listo, devolvemos el valor original sin tocar nada.
              if (xhr.readyState !== 4) {
                try {
                  return desc.get.call(xhr);
                } catch (e) {
                  return '';
                }
              }

              var text;
              try {
                text = desc.get.call(xhr);
              } catch (e) {
                return '';
              }

              if (typeof text !== 'string') return text;

              if (xhr.__lrPinyinClean === undefined) {
                try {
                  xhr.__lrPinyinClean = cleanJson3(text, isTranslation);
                } catch (e) {
                  xhr.__lrPinyinClean = text;
                }
              }

              if (!logged[url]) {
                logged[url] = true;
                try {
                  console.debug('[LR sin pinyin] timedtext procesado' + (isTranslation ? ' (traduccion)' : ''), url);
                } catch (e) {}
              }

              return xhr.__lrPinyinClean;
            }
          });
        }
      } catch (e) {
        // Si el navegador no permite redefinir responseText, no hacemos nada.
      }
    }

    return origOpen.apply(this, arguments);
  };

  } catch (e) {
    // Si algo falla al cargar el script, no rompemos YouTube.
    try { console.warn('[LR sin pinyin] script no cargado:', e); } catch (e2) {}
  }
})();
