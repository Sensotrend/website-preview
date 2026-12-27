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
    // The check character is derived, never required for editing the test identifier.
    const m = /^(\d{2})(\d{2})(\d{2})([+\-YXWVUABCDEF])9(\d{2})\S?$/.exec(normalized);
    if (!m) return null;
    const [, dd, mm, yy, separator, sequence] = m;
    const date = String(centuryForSeparator(separator) + Number(yy)) + '-' + mm + '-' + dd;
    const result = testIdentifier(date, separator, sequence);
    if (!result) return null;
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
  const identifier = get('identifier'), copy = get('copy'), status = get('test-status');
  const fi = document.documentElement.lang === 'fi';
  let editingIdentifier = false;
  const msg = {
    invalid: fi ? 'Valitse kelvollinen päivämäärä ja syötä kaksi numeroa.' : 'Choose a valid date and enter two digits.',
    centuryDate: fi ? 'Päivämäärää ei ole valitulla vuosisadalla. Valitse toinen päivämäärä.' : 'This date does not exist in the selected century. Choose another date.',
    decodeInvalid: fi ? 'Virheellinen testitunnus (yksilönumero 900–999).' : 'Invalid test identifier (individual number 900–999).',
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
    const value = r ? r.identifier : '';
    if (identifier.value !== value) identifier.value = value;
    identifier.removeAttribute('aria-invalid');
    editingIdentifier = false;
    copy.disabled = !r;
    const parsed = parseDate(date.value);
    status.textContent = r ? '' : parsed && !separatorsForYear(parsed.year).includes(separator.value) ? msg.centuryDate : msg.invalid;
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
  function identifierChanged(event) {
    editingIdentifier = true;
    const raw = identifier.value;
    const trimmed = raw.trim();
    const start = identifier.selectionStart, end = identifier.selectionEnd;
    // A deletion within an 11-character identifier may temporarily leave ten
    // characters. Let the user insert a replacement without appending a check
    // character midway through that edit.
    const midEdit = event.type === 'input' && trimmed.length === 10
      && typeof start === 'number' && start < raw.trimEnd().length;
    const decoded = midEdit ? null : decodeTestIdentifier(raw);
    if (!decoded) {
      copy.disabled = true;
      // Do not interrupt typing or overwrite incomplete/invalid input.
      const showError = event.type === 'blur' || identifier.value.trim().length >= 11;
      status.textContent = showError ? msg.decodeInvalid : '';
      if (showError) identifier.setAttribute('aria-invalid', 'true');
      else identifier.removeAttribute('aria-invalid');
      return;
    }
    date.value = decoded.date;
    separator.value = decoded.separator;
    sequence.value = decoded.sequence;
    update();
    // Updating an input's value normally moves its caret to the end. Preserve
    // the editing position, or select an automatically appended check character
    // so the next typed character replaces it rather than making a 12-char ID.
    if (event.type === 'input' && raw !== identifier.value && typeof start === 'number' && typeof end === 'number') {
      if (trimmed.length === 10 && start >= raw.trimEnd().length) {
        identifier.setSelectionRange(10,11);
      } else {
        const leading = raw.length - raw.trimStart().length;
        const clamp = pos => Math.max(0, Math.min(identifier.value.length, pos - leading));
        identifier.setSelectionRange(clamp(start),clamp(end));
      }
    }
  }
  identifier.addEventListener('input', identifierChanged);
  identifier.addEventListener('blur', () => {
    if (!editingIdentifier) return;
    identifierChanged({ type: 'blur' });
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
  fields.disabled = false;
  identifier.disabled = false;
  dateChanged();
})();
