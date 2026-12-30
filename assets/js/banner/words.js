/* The words that the figures write, in the page's language. The page carries its list
   (data/banner_words/) in #banner-words; without one the English text is used. */
const bannerWords = JSON.parse(document.querySelector('#banner-words')?.textContent || 'null');
const bannerNum = v => bannerWords ? String(v).replace(/[0-9]/g, d => '\u09e6\u09e7\u09e8\u09e9\u09ea\u09eb\u09ec\u09ed\u09ee\u09ef'[d]) : String(v);
const bannerText = (en, v = {}) => (bannerWords?.[en] ?? en).replace(/\{(\w+)\}/g, (_, k) => bannerNum(v[k]));
