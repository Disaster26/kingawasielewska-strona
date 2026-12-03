/* Tabela pomiaru pauzy kontrolnej: wiersze, zapis na koncie (albo w przeglądarce), druk. */
(function () {
	document.querySelectorAll('.tabela-pk').forEach(function (box) {
		var cfg = {};
		try { cfg = JSON.parse(box.getAttribute('data-pk') || '{}'); } catch (e) {}
		var klucz = 'kw_pk_' + (cfg.lekcja || 'podglad');
		var dane = Array.isArray(cfg.wiersze) ? cfg.wiersze : [];
		if (!cfg.ajax) {
			try { dane = JSON.parse(localStorage.getItem(klucz) || '[]'); } catch (e) { dane = []; }
		}
		var tbody = box.querySelector('tbody');
		var stan = box.querySelector('.tabela-pk-stan');
		var podsum = box.querySelector('.tabela-pk-podsumowanie');
		var ile = Math.max(parseInt(box.getAttribute('data-dni'), 10) || 28, dane.length);
		ile = Math.ceil(ile / 7) * 7;
		var pola = [
			['d', 'date', 'Data'],
			['g', 'time', 'Pora pomiaru'],
			['w', 'number', 'Wynik (s)'],
			['u', 'text', 'Uwagi']
		];

		function wiersz(nr, r) {
			var tr = document.createElement('tr');
			var th = document.createElement('th');
			th.scope = 'row';
			th.textContent = 'Dzień ' + nr;
			tr.appendChild(th);
			pola.forEach(function (p) {
				var td = document.createElement('td');
				td.className = 'pk-' + p[0];
				td.setAttribute('data-etykieta', p[2]);
				var i = document.createElement('input');
				i.type = p[1];
				i.name = p[0];
				i.setAttribute('aria-label', p[2] + ', dzień ' + nr);
				if (p[0] === 'w') { i.min = 0; i.max = 600; i.step = 1; i.inputMode = 'numeric'; i.placeholder = 's'; }
				if (p[0] === 'u') { i.maxLength = 300; }
				i.value = r && r[p[0]] !== undefined && r[p[0]] !== null ? r[p[0]] : '';
				td.appendChild(i);
				tr.appendChild(td);
			});
			tbody.appendChild(tr);
		}

		for (var n = 0; n < ile; n++) { wiersz(n + 1, dane[n]); }

		function zbierz() {
			return Array.prototype.map.call(tbody.rows, function (tr) {
				var r = {};
				tr.querySelectorAll('input').forEach(function (i) { r[i.name] = i.value.trim(); });
				return r;
			});
		}

		function podsumuj(w) {
			var wyniki = w.filter(function (r) { return r.w !== ''; }).map(function (r) { return parseInt(r.w, 10); });
			if (!wyniki.length) { podsum.textContent = 'Wpisz pierwszy wynik, a tutaj zobaczysz swoje postępy.'; return; }
			podsum.textContent = 'Pomiarów: ' + wyniki.length + ' · ostatni: ' + wyniki[wyniki.length - 1] + ' s · najlepszy: ' + Math.max.apply(null, wyniki) + ' s';
		}

		var czas;
		function zapisz() {
			var w = zbierz();
			podsumuj(w);
			clearTimeout(czas);
			stan.textContent = 'Zapisuję…';
			czas = setTimeout(function () {
				if (!cfg.ajax) {
					try { localStorage.setItem(klucz, JSON.stringify(w)); stan.textContent = 'Zapisano w tej przeglądarce'; } catch (e) { stan.textContent = ''; }
					return;
				}
				var fd = new FormData();
				fd.append('action', 'kw_pk_zapisz');
				fd.append('n', cfg.n);
				fd.append('lekcja', cfg.lekcja);
				fd.append('wiersze', JSON.stringify(w));
				fetch(cfg.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
					.then(function (r) { return r.json(); })
					.then(function (j) { stan.textContent = j && j.success ? 'Zapisano na Twoim koncie' : 'Nie udało się zapisać, spróbuj ponownie'; })
					.catch(function () { stan.textContent = 'Brak połączenia, wynik zapiszę przy następnej zmianie'; });
			}, 700);
		}

		podsumuj(zbierz());
		tbody.addEventListener('change', zapisz);
		tbody.addEventListener('input', function (e) { if (e.target.name === 'u' || e.target.name === 'w') { zapisz(); } });

		box.addEventListener('click', function (e) {
			var b = e.target.closest('[data-pk]');
			if (!b || b === box) { return; }
			if (b.getAttribute('data-pk') === 'dodaj') {
				var start = tbody.rows.length;
				for (var k = 1; k <= 7; k++) { wiersz(start + k, null); }
				tbody.rows[start].querySelector('input').focus();
			}
			if (b.getAttribute('data-pk') === 'drukuj') {
				document.documentElement.classList.add('drukuj-pk');
				window.print();
				setTimeout(function () { document.documentElement.classList.remove('drukuj-pk'); }, 500);
			}
		});
	});
})();
