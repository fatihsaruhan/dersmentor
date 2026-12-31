// DersMentor ortak ayar dosyası (quiz.html ve kagit.html bunu okur). Yalnızca burayı düzenleyin.
// Öğrenci takibi ve kağıt okuma sonuçları için Apps Script web uygulaması adresi (quiz_takip.gs).
// Boş bırakırsanız takip kapalıdır.
const TAKIP = "https://script.google.com/macros/s/AKfycbwzF3-xxP_F6npC9y4pPxDJU723dv8SE-l_ZeeIvPveEK6WdvGORnGMYNpjQJXKtfS3/exec";
const QUIZ_CSV = { 5: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQTf8mADwQ3UJcqWQQg-GEBa1zktxlsUfAV5ReoYP6eVd2yBV-GYVABWWxA8rMTNu0bgPN29p6wn99i/pub?gid=851657612&single=true&output=csv", 6: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQTf8mADwQ3UJcqWQQg-GEBa1zktxlsUfAV5ReoYP6eVd2yBV-GYVABWWxA8rMTNu0bgPN29p6wn99i/pub?gid=1044724685&single=true&output=csv", 7: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR69UPs8wkE2dIl6eWSdZSeHRnZVFhfRm7uUkjDV-8fKxnD_lX7aQqxUCWKHgU-rrWq-2HtoiuyIbV0/pub?gid=1349568474&single=true&output=csv
  ", 8: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQTf8mADwQ3UJcqWQQg-GEBa1zktxlsUfAV5ReoYP6eVd2yBV-GYVABWWxA8rMTNu0bgPN29p6wn99i/pub?gid=1349568474&single=true&output=csv" };
