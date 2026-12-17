// Test identifiers only. No persistence, network calls or real-identity validation.
(() => {
  'use strict';
  const characters = '0123456789ABCDEFHJKLMNPRSTUVWXY';
  const separatorsForYear = year => year >= 1800 && year < 1900 ? ['+']
    : year >= 1900 && year < 2000 ? ['-', 'Y', 'X', 'W', 'V', 'U']
    : year >= 2000 && year < 2100 ? ['A', 'B', 'C', 'D', 'E', 'F'] : [];
  function centuryForSeparator(separator) {
    return [1800, 1900, 2000].find(year => separatorsForYear(year).includes(separator));
  }
  function parseDate(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) return null;
    const [, fullYear, mm, dd] = m;
    const y = Number(fullYear), month = Number(mm), day = Number(dd);
    if (!separatorsForYear(y).length || month < 1 || month > 12) return null;
    const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (day < 1 || day > days[month - 1]) return null;
    return { year: y, digits: dd + mm + fullYear.slice(2) };
  }
  function testIdentifier(date, separator, sequence) {
    const parsed = parseDate(date);
    if (!parsed || !separatorsForYear(parsed.year).includes(separator) || !/^\d{2}$/.test(sequence)) return null;
    const number = '9' + sequence; // Fixed test/temporary-number range, never ordinary identifiers.
    const check = characters[Number(parsed.digits + number) % 31];
    return { identifier: parsed.digits + separator + number + check, check };
  }
  function withSex(sequence, sex) {
    if (!/^\d{2}$/.test(sequence) || !['female', 'male'].includes(sex)) return sequence;
    const n = Number(sequence);
    return String(n - n % 2 + (sex === 'male' ? 1 : 0)).padStart(2, '0');
  }
  function dateWithSeparator(date, separator) {
    const parsed = parseDate(date), century = centuryForSeparator(separator);
    if (!parsed || century === undefined) return null;
    const adjusted = String(century + parsed.year % 100) + date.slice(4);
    return parseDate(adjusted) ? adjusted : null;
  }
  function decodeTestIdentifier(value) {
    const normalized = value.trim().toUpperCase();
    const m = /^(\d{2})(\d{2})(\d{2})([+\-YXWVUABCDEF])9(\d{2})([0-9A-Z])$/.exec(normalized);
    if (!m) return null;
    const [, dd, mm, yy, separator, sequence] = m;
    const date = String(centuryForSeparator(separator) + Number(yy)) + '-' + mm + '-' + dd;
    const result = testIdentifier(date, separator, sequence);
    if (!result || result.identifier !== normalized) return null;
    return { date, separator, sequence, sex: Number(sequence) % 2 ? 'male' : 'female', ...result };
  }
  // Expose pure calculations to the dependency-free Node regression tests only.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { separatorsForYear, parseDate, testIdentifier, withSex, centuryForSeparator, dateWithSeparator, decodeTestIdentifier };
    return;
  }
  const form = document.getElementById('test-id-form');
  if (!form) return;
  const get = id => document.getElementById(id);
  const fields = get('test-fields'), date = get('date'), separator = get('separator');
  const sequence = get('sequence'), male = get('male'), female = get('female');
  const identifier = get('identifier'), check = get('checksum'), copy = get('copy'), status = get('test-status');
  const decodeForm = get('decode-form'), decodeFields = get('decode-fields');
  const existing = get('existing-identifier'), decodeStatus = get('decode-status');
  const parts = [['day',0,2],['month',2,4],['year',4,6],['separator',6,7],['prefix',7,8],['sequence',8,10],['check',10,11]];
  const fi = document.documentElement.lang === 'fi';
  const msg = {
    invalid: fi ? 'Valitse kelvollinen päivämäärä ja syötä kaksi numeroa.' : 'Choose a valid date and enter two digits.',
    centuryDate: fi ? 'Päivämäärää ei ole valitulla vuosisadalla. Valitse toinen päivämäärä.' : 'This date does not exist in the selected century. Choose another date.',
    decodeInvalid: fi ? 'Syötä kelvollinen 11-merkkinen testitunnus, jonka yksilönumero alkaa numerolla 9.' : 'Enter a valid 11-character test identifier with a 9-prefixed individual number.',
    decoded: fi ? 'Testitunnuksen tiedot on siirretty generaattoriin.' : 'The test identifier has been decoded into the generator fields.',
    copied: fi ? 'Testitunnus kopioitu.' : 'Test identifier copied.',
    manual: fi ? 'Tunnus on valittu. Kopioi se näppäimistöllä.' : 'Identifier selected. Copy it using your keyboard.'
  };
  function dateChanged() {
    const parsed = parseDate(date.value);
    if (parsed && !separatorsForYear(parsed.year).includes(separator.value)) {
      separator.value = separatorsForYear(parsed.year)[0];
    }
    update();
  }
  function separatorChanged() {
    const adjusted = dateWithSeparator(date.value, separator.value);
    if (adjusted) date.value = adjusted;
    update();
  }
  function update() {
    const r = testIdentifier(date.value, separator.value, sequence.value);
    if (/^\d{2}$/.test(sequence.value)) {
      male.checked = Number(sequence.value) % 2 === 1;
      female.checked = !male.checked;
    }
    identifier.value = r ? r.identifier : '';
    check.value = r ? r.check : '—';
    copy.disabled = !r;
    const parsed = parseDate(date.value);
    status.textContent = r ? '' : parsed && !separatorsForYear(parsed.year).includes(separator.value) ? msg.centuryDate : msg.invalid;
    for (const [part, start, end] of parts) {
      get('part-' + part).textContent = r ? r.identifier.slice(start, end) : '—';
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); update(); });
  date.addEventListener('input', dateChanged);
  separator.addEventListener('change', separatorChanged);
  sequence.addEventListener('input', update);
  sequence.addEventListener('blur', () => {
    if (/^\d$/.test(sequence.value)) sequence.value = sequence.value.padStart(2, '0');
    update();
  });
  form.addEventListener('change', event => {
    if (event.target.name === 'sex' && event.target.checked) {
      sequence.value = withSex(sequence.value, event.target.value);
      update();
    }
  });
  decodeForm.addEventListener('submit', event => {
    event.preventDefault();
    const decoded = decodeTestIdentifier(existing.value);
    if (!decoded) {
      decodeStatus.textContent = msg.decodeInvalid;
      existing.setAttribute('aria-invalid', 'true');
      return;
    }
    existing.removeAttribute('aria-invalid');
    date.value = decoded.date;
    separator.value = decoded.separator;
    sequence.value = decoded.sequence;
    update();
    decodeStatus.textContent = msg.decoded;
  });
  existing.addEventListener('input', () => {
    decodeStatus.textContent = '';
    existing.removeAttribute('aria-invalid');
  });
  copy.addEventListener('click', async () => {
    if (!identifier.value || copy.disabled) return;
    try {
      if (!navigator.clipboard) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(identifier.value);
      status.textContent = msg.copied;
    } catch {
      identifier.focus();
      identifier.select();
      status.textContent = msg.manual;
    }
  });
  identifier.addEventListener('focus', () => identifier.select());
  fields.disabled = false;
  decodeFields.disabled = false;
  dateChanged();
})();
