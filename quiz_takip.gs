/**
 * DersMentor · Öğrenci takip servisi (v1.1)
 *
 * KURULUM (bir kez):
 *  1) Yeni bir Google E-Tablo açın (adı örn. "DersMentor Takip").
 *  2) Uzantılar → Apps Script. Açılan editörde Kod.gs içeriğini silip bu kodun tamamını yapıştırın, kaydedin.
 *  3) Sol menüde "Proje ayarları" → Saat dilimi: (GMT+03:00) İstanbul seçin.
 *  4) Üstteki işlev listesinden  kurulum  seçip ▶ Çalıştır'a basın, izinleri verin. Sekmeler oluşur.
 *  5) Dağıt → Yeni dağıtım → Tür: Web uygulaması
 *        Şu kullanıcı olarak çalıştır: Ben
 *        Erişimi olan: Herkes
 *     Çıkan "Web uygulaması URL"sini kopyalayın.
 *  6) quiz.html içinde  const TAKIP = "";  satırının içine bu adresi yapıştırın, dosyayı siteye yükleyin.
 *
 * KODU DEĞİŞTİRİRSENİZ: Dağıt → Dağıtımları yönet → kalem → Sürüm: Yeni sürüm → Dağıt. (Adres aynı kalır.)
 * v1.0'dan geçiyorsanız: yeni kodu yapıştırın, tamSifirla() çalıştırın (eski kayıtlar silinir), sonra kurulum().
 * E-Tabloyu açınca üstte "DersMentor" menüsü çıkar (arşivle, yedek al, eski kayıtları sil).
 */
const SEK = { oku: "BENİ OKU", takip: "Takip", panel: "Panel", ogr: "Öğrenci Detayı", analiz: "Quiz Analizi", detay: "Detay", liste: "Liste", hata: "Hata günlüğü" };
const DEVAM = "🟡 Devam ediyor", SAKLAMA_GUN = 365, MAX_SATIR = 5000, KVKK_SURUM = "v1";
const BAS = ["Oturum", "Başlangıç", "Öğrenci", "Şube", "Sınıf", "Quiz", "Durum", "Cevaplanan", "Toplam", "İşaretli", "Kalan süre (sn)", "Doğru", "Yanlış", "Boş", "Başarı %", "Geçen süre (sn)", "Son güncelleme", "Sessiz (dk)", "Bitiş nedeni", "KVKK onayı"];
const GEN = [70, 130, 170, 55, 55, 200, 115, 75, 55, 65, 85, 55, 55, 45, 75, 85, 120, 75, 100, 90];   // toplam ≈ 1775 px (16:9, %100 yakınlaştırma)
const SIRALA = ["Başarı (yüksekten düşüğe)", "Başarı (düşükten yükseğe)", "Ad Soyad (A→Z)", "Şube, sonra Ad Soyad", "Tarih (yeni → eski)", "Tarih (eski → yeni)", "Süre (kısa → uzun)"];
const HARFLER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function onOpen() {
  SpreadsheetApp.getUi().createMenu("DersMentor")
    .addItem("Sınavı arşivle (kayıtları taşı, tabloyu temizle)", "arsivle")
    .addItem("Yedek al (Drive'a kopya)", "yedekAl")
    .addItem("Eski kayıtları sil (" + SAKLAMA_GUN + " günden eski)", "eskiKayitlariSil")
    .addSeparator().addItem("Kurulumu yenile (veri silinmez)", "kurulum").addToUi();
}

/* ---------------- KURULUM (veri silmez) ---------------- */
function kurulum() {
  const ss = SpreadsheetApp.getActive(), sh = ad => ss.getSheetByName(ad) || ss.insertSheet(ad);
  const s = {}; Object.keys(SEK).forEach(k => s[k] = sh(SEK[k]));
  takipKur_(s.takip); detayKur_(s.detay); listeKur_(s.liste); panelKur_(s.panel); ogrKur_(s.ogr); analizKur_(s.analiz); okuKur_(s.oku); hataKur_(s.hata);
  Object.keys(SEK).forEach((k, i) => { ss.setActiveSheet(s[k]); ss.moveActiveSheet(i + 1); });
  s.liste.hideSheet(); ss.setActiveSheet(s.takip);
  ["Sayfa1", "Sheet1"].forEach(ad => { const d = ss.getSheetByName(ad); if (d && d.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(d); });
  SpreadsheetApp.flush();
}
function genislet_(sh, n) { if (sh.getMaxRows() < n) sh.insertRowsAfter(sh.getMaxRows(), n - sh.getMaxRows()); }
function baslik_(r, vals) { r.setValues([vals]).setFontWeight("bold").setBackground("#1f4e79").setFontColor("#ffffff").setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true); }
function takipKur_(t) {
  genislet_(t, MAX_SATIR);
  t.getRange("A:A").setNumberFormat("@");
  baslik_(t.getRange(1, 1, 1, 20), BAS); t.setRowHeight(1, 42); t.setFrozenRows(1); t.setFrozenColumns(3);
  GEN.forEach((w, i) => t.setColumnWidth(i + 1, w));
  t.getRange("B2:B").setNumberFormat("dd.MM.yyyy HH:mm"); t.getRange("Q2:Q").setNumberFormat("dd.MM.yyyy HH:mm:ss");
  t.getRange(2, 1, MAX_SATIR - 1, 20).setFontSize(11).setVerticalAlignment("middle");
  t.getRange("D2:E").setHorizontalAlignment("center"); t.getRange("H2:P").setHorizontalAlignment("center"); t.getRange("R2:R").setHorizontalAlignment("center");
  t.setRowHeights(2, 400, 26);
  const R = "A2:T" + MAX_SATIR, kural = (f, c) => SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(f).setBackground(c).setRanges([t.getRange(R)]).build();
  t.setConditionalFormatRules([
    kural('=AND($G2="' + DEVAM + '",N($R2)>2)', "#f4cccc"), kural('=$G2="' + DEVAM + '"', "#fff2cc"),
    kural('=LEFT($G2,1)="✅"', "#d9ead3"), kural('=LEFT($G2,1)="⏰"', "#fce5cd")]);
  const f = t.getFilter(); if (f) f.remove(); t.getRange(1, 1, MAX_SATIR, 20).createFilter();   // başlıktaki ▼ ile istediğiniz sütuna göre sıralayın/süzün
  t.setTabColor("#1f4e79");
}
function detayKur_(d) {
  genislet_(d, 20000);
  baslik_(d.getRange(1, 1, 1, 9), ["Oturum", "Quiz", "Öğrenci", "Şube", "Soru", "Verilen cevap", "Doğru cevap", "Sonuç", "Doğru (1/0)"]);
  d.getRange("A:A").setNumberFormat("@"); d.setFrozenRows(1); d.setRowHeight(1, 36);
  [70, 220, 170, 55, 430, 160, 160, 60, 80].forEach((w, i) => d.setColumnWidth(i + 1, w));
  d.getRange("D2:D").setHorizontalAlignment("center"); d.getRange("H2:I").setHorizontalAlignment("center");
  d.setConditionalFormatRules([SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("✗").setFontColor("#cc0000").setBold(true).setRanges([d.getRange("H2:H20000")]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("✓").setFontColor("#38761d").setBold(true).setRanges([d.getRange("H2:H20000")]).build()]);
  const f = d.getFilter(); if (f) f.remove(); d.getRange(1, 1, 20000, 9).createFilter(); d.setTabColor("#7f7f7f");
}
function listeKur_(l) {
  l.clear();
  l.getRange("A1").setValue("Tümü"); l.getRange("A2").setFormula('=IFERROR(SORT(UNIQUE(FILTER(Takip!F2:F,Takip!F2:F<>""))),"")');
  l.getRange("B1").setValue("(seçin)");
  l.getRange("B2").setFormula('=IFERROR(SORT(FILTER(ARRAYFORMULA(Takip!C2:C&" ("&Takip!D2:D&") · "&Takip!F2:F&" · "&TEXT(Takip!B2:B,"dd.MM HH:mm")&" ["&Takip!A2:A&"]"),Takip!A2:A<>""),1,TRUE),"")');
  l.getRange(1, 4, 27, 1).setValues([["Tümü"]].concat(HARFLER.map(h => [h])));
  l.getRange(1, 6, 8, 1).setValues([["Sırala"]].concat(SIRALA.map(x => [x])));
  l.getRange(1, 8, 4, 1).setValues([["Tümü"], ["Bitti"], ["Devam ediyor"], ["Süre doldu"]]);
  l.getRange(1, 10, 5, 1).setValues([["Tümü"], [5], [6], [7], [8]]);
}
function secim_(hucre, aralik, deger) { hucre.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(aralik, true).setAllowInvalid(false).build()); if (deger !== undefined) hucre.setValue(deger); hucre.setBackground("#fff2cc").setFontWeight("bold").setHorizontalAlignment("center"); }
function panelKur_(p) {
  const l = SpreadsheetApp.getActive().getSheetByName(SEK.liste), eski = p.getRange("B3:B7").getValues().map(r => r[0]);
  p.clear(); p.clearConditionalFormatRules(); genislet_(p, 600);
  p.getRange("A1").setValue("📊 Sınav Paneli").setFontSize(20).setFontWeight("bold").setFontColor("#1f4e79");
  p.getRange("A2").setValue("Sarı kutulardan seçin; tablo kendiliğinden süzülür ve sıralanır (canlı sınavda da güncellenir).").setFontColor("#666666");
  [["Şube", "D1:D27", "Tümü"], ["Sınıf", "J1:J5", "Tümü"], ["Quiz", "A1:A300", "Tümü"], ["Durum", "H1:H4", "Tümü"], ["Sırala", "F2:F8", SIRALA[0]]].forEach((x, i) => {
    const r = 3 + i; p.getRange(r, 1).setValue(x[0]).setFontWeight("bold").setHorizontalAlignment("right"); p.getRange(r, 2, 1, 3).merge();
    secim_(p.getRange(r, 2), l.getRange(x[1]), eski[i] || x[2]); p.setRowHeight(r, 30);
  });
  const q = '"select C, D, E, F, G, L, M, N, O, P, B where A is not null"&IF(B3="Tümü",""," and D = \'"&B3&"\'")&IF(B4="Tümü",""," and E = "&B4)&IF(B5="Tümü",""," and F = \'"&SUBSTITUTE(B5,"\'","")&"\'")&IF(B6="Tümü",""," and G contains \'"&B6&"\'")&" order by "&CHOOSE(MATCH(B7,Liste!F2:F8,0),"O desc","O asc","C asc","D asc, C asc","B desc","B asc","P asc")&" label C \'Öğrenci\', D \'Şube\', E \'Sınıf\', F \'Quiz\', G \'Durum\', L \'Doğru\', M \'Yanlış\', N \'Boş\', O \'Başarı %\', P \'Süre (sn)\', B \'Başlangıç\' format B \'dd.MM.yyyy HH:mm\'"';
  p.getRange("A10").setFormula('=IFERROR(QUERY(Takip!A1:T,' + q + ',1),"Bu seçimle eşleşen kayıt yok")');
  [200, 60, 60, 230, 125, 65, 65, 50, 90, 90, 135].forEach((w, i) => p.setColumnWidth(i + 1, w));
  p.getRange("A10:K600").setFontSize(12).setVerticalAlignment("middle"); p.getRange("B10:K600").setHorizontalAlignment("center"); p.setRowHeights(10, 200, 28);
  p.getRange("A10:K10").setFontWeight("bold").setBackground("#1f4e79").setFontColor("#ffffff");
  p.getRange("I11:I600").setNumberFormat("0");
  p.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND(ISNUMBER($I11),$I11<50)').setFontColor("#cc0000").setRanges([p.getRange("I11:I600")]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND(ISNUMBER($I11),$I11>=80)').setFontColor("#38761d").setBold(true).setRanges([p.getRange("I11:I600")]).build()]);
  p.setTabColor("#38761d");
}
function ogrKur_(o) {
  const l = SpreadsheetApp.getActive().getSheetByName(SEK.liste), eski = o.getRange("B3").getValue();
  o.clear(); genislet_(o, 300);
  o.getRange("A1").setValue("🧑‍🎓 Öğrenci Detayı").setFontSize(20).setFontWeight("bold").setFontColor("#1f4e79");
  o.getRange("A3").setValue("Kayıt seç →").setFontWeight("bold").setHorizontalAlignment("right"); o.getRange("B3:C3").merge(); secim_(o.getRange("B3"), l.getRange("B1:B3000"), eski || "(seçin)"); o.setRowHeight(3, 32);
  o.getRange("H3").setFormula('=IFERROR(REGEXEXTRACT(B3,"\\[(.+)\\]$"),"")').setFontColor("#ffffff");
  const al = [["Öğrenci", "C"], ["Şube", "D"], ["Quiz", "F"], ["Durum", "G"], ["Doğru", "L"], ["Yanlış", "M"], ["Boş", "N"], ["Başarı %", "O"], ["Geçen süre (sn)", "P"]];
  al.forEach((x, i) => { o.getRange(5 + i, 1).setValue(x[0]).setFontWeight("bold").setHorizontalAlignment("right"); o.getRange(5 + i, 2).setFormula('=IFERROR(INDEX(Takip!' + x[1] + ':' + x[1] + ',MATCH($H$3,Takip!A:A,0)),"")').setHorizontalAlignment("left"); });
  baslik_(o.getRange("A16:E16"), ["Soru", "Verilen cevap", "Doğru cevap", "Sonuç", "Doğru (1/0)"]);
  o.getRange("A17").setFormula('=IFERROR(FILTER(Detay!E2:I,Detay!A2:A=H3),"Yukarıdan bir kayıt seçin")');
  [520, 200, 200, 70, 80].forEach((w, i) => o.setColumnWidth(i + 1, w));
  o.getRange("A17:E300").setFontSize(12).setVerticalAlignment("middle").setWrap(true); o.getRange("D17:E300").setHorizontalAlignment("center");
  o.setConditionalFormatRules([SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("✗").setBackground("#f4cccc").setRanges([o.getRange("D17:D300")]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("✓").setBackground("#d9ead3").setRanges([o.getRange("D17:D300")]).build()]);
  o.setTabColor("#7030a0");
}
function analizKur_(a) {
  const l = SpreadsheetApp.getActive().getSheetByName(SEK.liste), eski = a.getRange("B3").getValue();
  a.clear(); genislet_(a, 300);
  a.getRange("A1").setValue("📈 Quiz Analizi").setFontSize(20).setFontWeight("bold").setFontColor("#1f4e79");
  a.getRange("A3").setValue("Quiz seç →").setFontWeight("bold").setHorizontalAlignment("right"); a.getRange("B3:D3").merge(); secim_(a.getRange("B3"), l.getRange("A2:A300"), eski || ""); a.setRowHeight(3, 32);
  const f = (txt, fm) => ({ txt, fm });
  [f("Katılan öğrenci", '=COUNTIFS(Takip!F:F,$B$3)'), f("Sınavı bitiren", '=COUNTIFS(Takip!F:F,$B$3,Takip!G:G,"<>' + DEVAM + '")'),
   f("Ortalama başarı %", '=IFERROR(ROUND(AVERAGEIFS(Takip!O:O,Takip!F:F,$B$3,Takip!G:G,"<>' + DEVAM + '"),1),"")'),
   f("En yüksek %", '=IFERROR(MAXIFS(Takip!O:O,Takip!F:F,$B$3,Takip!G:G,"<>' + DEVAM + '"),"")'), f("En düşük %", '=IFERROR(MINIFS(Takip!O:O,Takip!F:F,$B$3,Takip!G:G,"<>' + DEVAM + '"),"")')]
    .forEach((x, i) => { a.getRange(5 + i, 1).setValue(x.txt).setFontWeight("bold").setHorizontalAlignment("right"); a.getRange(5 + i, 2).setFormula(x.fm).setHorizontalAlignment("left").setFontWeight("bold"); });
  a.getRange("A12").setValue("Şubelere göre").setFontWeight("bold").setFontSize(13);
  a.getRange("A13").setFormula('=IFERROR(QUERY(Takip!A1:T,"select D, count(A), avg(O), max(O), min(O) where F = \'"&SUBSTITUTE($B$3,"\'","")&"\' and G <> \'' + DEVAM + '\' group by D order by D label D \'Şube\', count(A) \'Katılan\', avg(O) \'Ort. %\', max(O) \'En yüksek\', min(O) \'En düşük\' format avg(O) \'0.0\'",1),"Seçilen quiz için biten kayıt yok")');
  a.getRange("G12").setValue("Soru analizi (en zor sorular üstte)").setFontWeight("bold").setFontSize(13);
  a.getRange("G13").setFormula('=IFERROR(QUERY(Detay!A1:I,"select E, avg(I), count(I) where B = \'"&SUBSTITUTE($B$3,"\'","")&"\' group by E order by avg(I) label E \'Soru\', avg(I) \'Doğru oranı\', count(I) \'Cevaplayan\' format avg(I) \'0%\'",1),"Seçilen quiz için veri yok")');
  [200, 95, 95, 95, 95, 20, 520, 95, 95].forEach((w, i) => a.setColumnWidth(i + 1, w));
  a.getRange("A5:I300").setFontSize(12).setVerticalAlignment("middle"); a.getRange("G13:G300").setWrap(true); a.getRange("B13:E300").setHorizontalAlignment("center"); a.getRange("H13:I300").setHorizontalAlignment("center");
  a.setTabColor("#e69138");
}
function hataKur_(h) { h.getRange(1, 1, 1, 3).setValues([["Zaman", "İşlev", "Mesaj"]]).setFontWeight("bold"); h.setColumnWidth(1, 150); h.setColumnWidth(2, 120); h.setColumnWidth(3, 600); h.setTabColor("#cc0000"); }
function okuKur_(o) {
  o.clear(); o.setColumnWidth(1, 1100); o.setHiddenGridlines(true);
  const S = [["📘 DersMentor Takip · Nasıl kullanılır?", "t"],
    ["", ""], ["SEKMELER", "b"],
    ["• Takip: Canlı liste. Öğrenci girince satır açılır, 20 sn'de bir güncellenir. 🟡 devam ediyor, ✅ bitti, ⏰ süre doldu. 'Sessiz (dk)' 2'yi geçerse satır kızarır (bağlantı koptu/kapattı olabilir).", ""],
    ["• Panel: Şube, sınıf, quiz, durum seçin; sıralamayı (başarı, ad, şube, tarih, süre) seçin, tablo kendiliğinden düzenlenir.", ""],
    ["• Öğrenci Detayı: Listeden bir kayıt seçin, o öğrencinin her soruya verdiği cevabı ✓/✗ ile görün.", ""],
    ["• Quiz Analizi: Bir quiz seçin; katılım, ortalama, şube karşılaştırması ve en zor sorular çıkar.", ""],
    ["• Detay: Ham veri (her öğrenci × her soru). Başlıktaki ▼ ile süzüp sıralayabilirsiniz.", ""],
    ["• Takip ve Detay başlıklarındaki ▼ düğmesiyle istediğiniz sütuna göre (şube, başarı, tarih, ad…) sıralayabilir ve süzebilirsiniz.", ""],
    ["", ""], ["HER SINAVDAN SONRA", "b"],
    ["• Menü: DersMentor → Sınavı arşivle. Kayıtlar tarihli sekmelere taşınır, tablo sonraki sınav için boşalır (geçmiş kayıtlar silinmez).", ""],
    ["• Tablo 16:9 ekran için ayarlıdır: tarayıcıyı %100 yakınlaştırmada, tam ekranda (F11) kullanın.", ""],
    ["", ""], ["VERİ GÜVENLİĞİ VE KVKK", "b"],
    ["• Bu dosyayı yalnızca siz görebilirsiniz; başkalarıyla paylaşmayın. Paylaşırsanız 'yalnızca görüntüleyen' yetkisi verin.", ""],
    ["• Kayıtlar ad, soyad, şube ve sonuç içerir. Aydınlatma metni sitede gizlilik.html sayfasındadır; öğrenci onay kutusu işaretlemeden giremez, onay zamanı 'KVKK onayı' sütununa yazılır.", ""],
    ["• Saklama: " + SAKLAMA_GUN + " günden eski kayıtlar için menüden 'Eski kayıtları sil'i çalıştırın (öğretim yılı sonunda silmenizi öneririm).", ""],
    ["• Yedek: Menüden 'Yedek al' ya da gunlukYedekKur() çalıştırın (her gece Drive'a kopya).", ""],
    ["", ""], ["SORUN ÇIKARSA", "b"],
    ["• 'Hata günlüğü' sekmesine bakın. Kodu değiştirdiyseniz Dağıt → Dağıtımları yönet → Yeni sürüm yapmayı unutmayın.", ""],
    ["• Satır sayısı 5000'i aşarsa önce 'Sınavı arşivle' çalıştırın.", ""]];
  S.forEach((x, i) => { const c = o.getRange(i + 1, 1); c.setValue(x[0]).setWrap(true).setFontSize(x[1] === "t" ? 20 : 12); if (x[1]) c.setFontWeight("bold").setFontColor("#1f4e79"); });
  o.setTabColor("#999999");
}

/* ---------------- ALICI ---------------- */
function doGet() { return ContentService.createTextOutput("DersMentor takip servisi çalışıyor ✔"); }
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.tryLock(20000);
  try {
    const p = JSON.parse(e.postData.contents); p.id = String(p.id || "").replace(/[^a-z0-9]/gi, "").slice(0, 30);
    if (!p.id) return ok_("id yok");
    if (p.a === "basla") basla_(p); else if (p.a === "ilerle") ilerle_(p); else if (p.a === "bitir") bitir_(p);
    return ok_("ok");
  } catch (err) { log_("doPost", err); return ok_("hata"); } finally { try { lock.releaseLock(); } catch (x) {} }
}
const ok_ = m => ContentService.createTextOutput(m);
const buyuk_ = s => String(s == null ? "" : s).replace(/\s+/g, " ").trim().replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase();
const temiz_ = (v, n) => { let s = String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n || 200); if (/^[=+\-@]/.test(s)) s = "'" + s; return s; };
const sayi_ = v => { const n = Number(v); return isFinite(n) ? n : 0; };
const sube_ = v => { const s = String(v || "").toUpperCase().trim(); return /^[A-Z]$/.test(s) ? s : "?"; };
const sinif_ = v => { const n = parseInt(v, 10); return n >= 1 && n <= 12 ? n : ""; };
function log_(fn, err) { try { const h = SpreadsheetApp.getActive().getSheetByName(SEK.hata); if (!h) return; h.appendRow([new Date(), fn, String(err && err.stack || err).slice(0, 500)]); if (h.getLastRow() > 500) h.deleteRows(2, 100); } catch (x) {} }
function satir_(sh, id) {
  const cache = CacheService.getScriptCache(), v = cache.get("r_" + id);
  if (v && String(sh.getRange(+v, 1).getValue()) === id) return +v;
  const f = sh.getRange("A:A").createTextFinder(id).matchEntireCell(true).findNext();
  if (f) { cache.put("r_" + id, String(f.getRow()), 21600); return f.getRow(); }
  return 0;
}
function basla_(p) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SEK.takip); if (satir_(sh, p.id)) return;
  const r = Math.max(sh.getLastRow(), 1) + 1, now = new Date();
  sh.getRange(r, 1, 1, 17).setValues([[p.id, now, buyuk_(temiz_(p.ad, 60)), sube_(p.sb), sinif_(p.sn), temiz_(p.quiz, 120), DEVAM, 0, sayi_(p.toplam), 0, sayi_(p.sure), "", "", "", "", "", now]]);
  sh.getRange(r, 18).setFormula('=IF(G' + r + '="' + DEVAM + '",ROUND((NOW()-Q' + r + ')*1440,1),"")');
  sh.getRange(r, 20).setValue(p.kv ? String(p.kv).slice(0, 8) + " · " + Utilities.formatDate(now, Session.getScriptTimeZone(), "dd.MM.yyyy HH:mm") : "—");
  CacheService.getScriptCache().put("r_" + p.id, String(r), 21600);
}
function ilerle_(p) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SEK.takip); let r = satir_(sh, p.id);
  if (!r) { basla_(p); r = satir_(sh, p.id); if (!r) return; }
  if (sh.getRange(r, 7).getValue() !== DEVAM) return;
  sh.getRange(r, 8).setValue(sayi_(p.cev)); sh.getRange(r, 10, 1, 2).setValues([[sayi_(p.isr), sayi_(p.kalan)]]); sh.getRange(r, 17).setValue(new Date());
}
function bitir_(p) {
  const ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(SEK.takip); let r = satir_(sh, p.id);
  if (!r) { basla_(p); r = satir_(sh, p.id); if (!r) return; }
  if (sh.getRange(r, 7).getValue() !== DEVAM) return;   // aynı sonuç iki kez gelirse tekrar yazma
  const now = new Date(), sure = p.neden === "sure";
  sh.getRange(r, 7, 1, 11).setValues([[sure ? "⏰ Süre doldu" : "✅ Bitti", sayi_(p.d) + sayi_(p.y), sayi_(p.toplam), sayi_(p.isr), 0, sayi_(p.d), sayi_(p.y), sayi_(p.b), sayi_(p.yuzde), sayi_(p.gecen), now]]);
  sh.getRange(r, 19).setValue(sure ? "Süre doldu" : "Öğrenci bitirdi");
  const det = Array.isArray(p.det) ? p.det.slice(0, 120) : [];
  if (det.length) {
    const d = ss.getSheetByName(SEK.detay), ad = buyuk_(temiz_(p.ad, 60)), sb = sube_(p.sb), qz = temiz_(p.quiz, 120), s0 = Math.max(d.getLastRow(), 1) + 1;
    d.getRange(s0, 1, det.length, 9).setValues(det.map(x => [p.id, qz, ad, sb, temiz_(x.q, 140), temiz_(x.v, 60) || "(boş)", temiz_(x.dg, 60), x.ok === 1 ? "✓" : x.ok === 0 ? "✗" : "—", x.ok === 1 ? 1 : 0]));
  }
}

/* ---------------- BAKIM ---------------- */
/** Sınav bitince: kayıtları tarihli yeni sekmelere taşır, Takip/Detay'ı temizler. Geçmiş silinmez. */
function arsivle() {
  const ss = SpreadsheetApp.getActive(), etiket = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH.mm");
  [SEK.takip, SEK.detay].forEach(ad => {
    const s = ss.getSheetByName(ad); if (s.getLastRow() < 2) return;
    const c = s.copyTo(ss).setName(ad + " " + etiket); const f = c.getFilter(); if (f) f.remove(); c.setConditionalFormatRules([]);
    if (ad === SEK.takip) { const v = c.getRange(2, 18, s.getLastRow() - 1, 1); v.clearContent(); }
    c.setTabColor("#bbbbbb"); s.getRange(2, 1, s.getLastRow() - 1, s.getLastColumn()).clearContent();
  });
  SpreadsheetApp.getUi().alert("Arşivlendi: " + etiket);
}
function yedekAl() { const f = DriveApp.getFileById(SpreadsheetApp.getActive().getId()); f.makeCopy(f.getName() + " · yedek " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd")); }
function gunlukYedekKur() { ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "yedekAl").forEach(t => ScriptApp.deleteTrigger(t)); ScriptApp.newTrigger("yedekAl").timeBased().everyDays(1).atHour(3).create(); }
function eskiKayitlariSil() {
  const ui = SpreadsheetApp.getUi(); if (ui.alert("Eski kayıtlar silinsin mi?", SAKLAMA_GUN + " günden eski kayıtlar kalıcı olarak silinir.", ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  const ss = SpreadsheetApp.getActive(), t = ss.getSheetByName(SEK.takip), d = ss.getSheetByName(SEK.detay), sinir = new Date(Date.now() - SAKLAMA_GUN * 864e5), silId = {};
  if (t.getLastRow() > 1) { const v = t.getRange(2, 1, t.getLastRow() - 1, 2).getValues(); for (let i = v.length - 1; i >= 0; i--) if (v[i][1] instanceof Date && v[i][1] < sinir) { silId[v[i][0]] = 1; t.deleteRow(i + 2); } }
  if (d.getLastRow() > 1) { const v = d.getRange(2, 1, d.getLastRow() - 1, 1).getValues(); for (let i = v.length - 1; i >= 0; i--) if (silId[v[i][0]]) d.deleteRow(i + 2); }
  ui.alert("Tamam.");
}
/** v1.0'dan geçişte ya da baştan başlamak için (tüm kayıtları siler). */
function tamSifirla() {
  const ui = SpreadsheetApp.getUi(); if (ui.alert("TÜM kayıtlar silinsin mi?", "Takip ve Detay sekmelerindeki tüm veriler kalıcı olarak silinir.", ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  const ss = SpreadsheetApp.getActive(); [SEK.takip, SEK.detay].forEach(ad => { const s = ss.getSheetByName(ad); if (s) s.clear(); });
  kurulum();
}
