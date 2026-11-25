// formularze w podglądzie: bez wysyłki, tylko informacja
document.querySelectorAll('form[data-podglad-form]').forEach(function (f) {
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = f.querySelector('.podglad-msg');
    if (!m) { m = document.createElement('p'); m.className = 'podglad-msg'; f.appendChild(m); }
    m.textContent = 'To podgląd: formularz zadziała po uruchomieniu strony na kingawasielewska.pl.';
  });
});
