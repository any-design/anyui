// Native input events cover software keyboards, dictation and one-time-code autofill.
// Select the active digit so a new character replaces it in the browser itself.
export function otpLength(length) {
  return Number.isSafeInteger(length) && length > 0 ? length : 6;
}

export function otpValue(value, length) {
  return String(value ?? '').replace(/\s/g, '').slice(0, otpLength(length));
}

export function otpIndex(index, value, length) {
  return Math.max(0, Math.min(index, value.length, otpLength(length) - 1));
}

export function selectOtpCell(input, index) {
  if (input && input === input.ownerDocument.activeElement) {
    input.setSelectionRange(index, index + 1);
  }
}

export function otpKeydown(event, index, value, update) {
  if (event.defaultPrevented || event.isComposing || event.keyCode === 229 ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const input = event.target;
  const start = input.selectionStart ?? index;
  const end = input.selectionEnd ?? start;
  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowRight':
      update(value, index + (event.key === 'ArrowLeft' ? -1 : 1));
      break;
    case 'Home':
    case 'End':
      update(value, event.key === 'Home' ? 0 : value.length);
      break;
    case 'Backspace':
    case 'Delete': {
      const backward = event.key === 'Backspace';
      const from = start === end && backward ? Math.max(0, start - 1) : start;
      const to = start === end && !backward ? start + 1 : end;
      update(value.slice(0, from) + value.slice(to), backward ? start - 1 : start);
      break;
    }
    default:
      return;
  }
  event.preventDefault();
}

export function otpInput(input, length, update) {
  const cursor = input.selectionStart ?? input.value.length;
  update(input.value, otpValue(input.value.slice(0, cursor), length).length);
}

export function otpPaste(event, length, update) {
  const pasted = otpValue(event.clipboardData?.getData('text'), length);
  if (!pasted) return;
  event.preventDefault();
  update(pasted, pasted.length);
}
