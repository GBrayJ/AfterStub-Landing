export function initSmsOptInDemo() {
  const root = document.querySelector('[data-sms-demo]');
  if (!root) return;

  // --- Step 1: Phone entry -> simulated OTP SMS -> code verification ---
  const step1Form = root.querySelector('[data-step1-form]');
  const phoneInput = root.querySelector('[data-phone-input]');
  const step1Error = root.querySelector('[data-step1-error]');
  const step1Entry = root.querySelector('[data-step1-entry]');
  const step1Verify = root.querySelector('[data-step1-verify]');
  const step1Done = root.querySelector('[data-step1-done]');
  const sentToLabel = root.querySelector('[data-sent-to]');
  const codeInput = root.querySelector('[data-code-input]');
  const verifyForm = root.querySelector('[data-verify-form]');
  const verifyError = root.querySelector('[data-verify-error]');
  const autofillBtn = root.querySelector('[data-autofill-code]');
  const resetBtns = root.querySelectorAll('[data-reset-step1]');

  const formatUsPhone = (raw) => {
    const digits = raw.replace(/\D/g, '').slice(0, 10);
    if (digits.length === 0) return '';
    if (digits.length <= 3) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  };

  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      phoneInput.value = formatUsPhone(phoneInput.value);
      if (step1Error) step1Error.textContent = '';
    });
  }

  const showStep1Pane = (pane) => {
    if (step1Entry) step1Entry.hidden = pane !== 'entry';
    if (step1Verify) step1Verify.hidden = pane !== 'verify';
    if (step1Done) step1Done.hidden = pane !== 'done';
  };

  if (step1Form && phoneInput) {
    step1Form.addEventListener('submit', (e) => {
      e.preventDefault();
      const digits = phoneInput.value.replace(/\D/g, '');
      if (digits.length !== 10) {
        if (step1Error) step1Error.textContent = 'Enter a 10-digit US mobile number.';
        phoneInput.focus();
        return;
      }
      if (sentToLabel) sentToLabel.textContent = `+1 ${formatUsPhone(digits)}`;
      if (codeInput) codeInput.value = '';
      if (verifyError) verifyError.textContent = '';
      showStep1Pane('verify');
      codeInput?.focus();
    });
  }

  if (autofillBtn && codeInput) {
    autofillBtn.addEventListener('click', () => {
      codeInput.value = '482910';
      if (verifyError) verifyError.textContent = '';
    });
  }

  if (verifyForm && codeInput) {
    verifyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = codeInput.value.replace(/\D/g, '');
      if (code !== '482910') {
        if (verifyError) verifyError.textContent = 'Enter 482910 from the preview text above.';
        codeInput.focus();
        return;
      }
      showStep1Pane('done');
    });
  }

  for (const btn of resetBtns) {
    btn.addEventListener('click', () => {
      if (step1Error) step1Error.textContent = '';
      if (verifyError) verifyError.textContent = '';
      showStep1Pane('entry');
      phoneInput?.focus();
    });
  }

  // --- Step 2: Optional Marketing SMS (Sign-Up checkbox + Settings switch) ---
  const marketingCheckbox = root.querySelector('[data-marketing-checkbox]');
  const signupContinueBtn = root.querySelector('[data-signup-continue]');
  const signupStatus = root.querySelector('[data-signup-status]');
  const marketingSwitch = root.querySelector('[data-marketing-switch]');
  const settingsStatus = root.querySelector('[data-settings-status]');

  const syncMarketingUi = (enabled) => {
    if (marketingCheckbox) {
      marketingCheckbox.checked = enabled;
    }
    if (marketingSwitch) {
      marketingSwitch.setAttribute('aria-checked', enabled ? 'true' : 'false');
      marketingSwitch.classList.toggle('phone-toggle--on', enabled);
    }
    if (settingsStatus) {
      settingsStatus.textContent = enabled
        ? 'Opted in to marketing SMS · Reply STOP anytime'
        : 'Marketing SMS off · Verification codes stay active';
    }
  };

  if (marketingCheckbox) {
    marketingCheckbox.addEventListener('change', () => {
      syncMarketingUi(marketingCheckbox.checked);
      if (signupStatus) signupStatus.textContent = '';
    });
  }

  if (signupContinueBtn) {
    signupContinueBtn.addEventListener('click', () => {
      const optedIn = Boolean(marketingCheckbox?.checked);
      if (signupStatus) {
        signupStatus.textContent = optedIn
          ? 'Account ready · Marketing SMS on'
          : 'Account ready · Marketing SMS off (optional)';
      }
    });
  }

  if (marketingSwitch) {
    marketingSwitch.addEventListener('click', () => {
      const next = marketingSwitch.getAttribute('aria-checked') !== 'true';
      syncMarketingUi(next);
    });
  }
}
