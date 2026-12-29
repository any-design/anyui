import {
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
} from 'react';
import {
  closedSuggestions,
  createSuggestions,
} from '../../../svelte/src/internal/autocomplete.js';
import { positionListbox, revealOption } from '../../../svelte/src/internal/listbox.js';
import { fieldAttrs } from '../../../svelte/src/internal/fieldAttrs.js';
import { FormItemContext, useFieldClear } from '../formItemContext';

type Props = Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onSelect' | 'onChange' | 'type'
> & {
  modelValue?: string;
  options?: readonly string[];
  fetchSuggestions?: (query: string, signal: AbortSignal) => Promise<readonly string[]>;
  minLength?: number;
  readonly?: boolean;
  suggestionsLabel?: string;
  loadingText?: string;
  emptyText?: string;
  errorText?: string;
  onUpdateModelValue?: (value: string) => void;
  onChange?: (value: string) => void;
  onSelect?: (value: string) => void;
};
export function Autocomplete({
  modelValue = '',
  options,
  fetchSuggestions,
  minLength,
  readonly,
  readOnly = readonly,
  disabled,
  suggestionsLabel = 'Suggestions',
  loadingText = 'Loading…',
  emptyText = 'No suggestions',
  errorText = 'Unable to load suggestions',
  onUpdateModelValue,
  onChange,
  onSelect,
  onBlur,
  onFocus,
  onClick,
  onKeyDown,
  onCompositionStart,
  onCompositionEnd,
  className = '',
  ...attrs
}: Props) {
  const form = useContext(FormItemContext);
  const listId = 'anyui-options-' + useId();
  const popup = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(modelValue);
  const current = useRef(text);
  const committed = useRef(text);
  const [state, setState] = useState(closedSuggestions);
  const [menu] = useState(() => createSuggestions(setState));
  const config = { options, fetchSuggestions, minLength, readonly: readOnly, disabled };
  useEffect(() => {
    if (modelValue !== current.current) {
      current.current = committed.current = modelValue;
      setText(modelValue);
      if (popup.current) menu.search(modelValue, config);
    }
  }, [modelValue]);
  useEffect(() => {
    if (popup.current) menu.search(current.current, config, true);
  }, [options, fetchSuggestions, minLength, readOnly, disabled]);
  useEffect(() => menu.close, [menu]);
  useLayoutEffect(() => {
    if (popup.current) return positionListbox(popup.current);
  }, [state.open]);
  useLayoutEffect(() => revealOption(popup.current, state.active), [state.active]);
  function update(value: string) {
    if (value === current.current) return;
    current.current = value;
    setText(value);
    onUpdateModelValue?.(value);
  }
  function commit(validate = true) {
    if (current.current === committed.current) return;
    committed.current = current.current;
    onChange?.(current.current);
    if (validate) form?.notifyChange();
  }
  function select(value: string) {
    menu.close();
    update(value);
    commit();
    onSelect?.(value);
  }
  function input(value: string) {
    update(value);
    menu.search(value, config);
  }
  useFieldClear(form?.clearSignal, () => {
    menu.close();
    update('');
    commit(false);
  });
  return (
    <div
      className={`a-input a-autocomplete${disabled ? ' a-input--disabled' : ''} ${className}`.trim()}
    >
      <input
        {...attrs}
        {...fieldAttrs(form, attrs)}
        className="a-input__inner"
        type="text"
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={state.open}
        aria-controls={state.open ? listId : undefined}
        aria-activedescendant={state.active < 0 ? undefined : listId + '-' + state.active}
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        onFocus={(event) => {
          onFocus?.(event);
          menu.search(current.current, config);
        }}
        onClick={(event) => {
          onClick?.(event);
          menu.search(current.current, config);
        }}
        onChange={(event) => input(event.currentTarget.value)}
        onBlur={(event) => {
          menu.composition(false);
          menu.close();
          commit();
          onBlur?.(event);
          form?.notifyBlur();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented && !event.nativeEvent.isComposing)
            menu.keydown(event, config, select);
        }}
        onCompositionStart={(event) => {
          menu.composition(true);
          onCompositionStart?.(event);
        }}
        onCompositionEnd={(event) => {
          menu.composition(false);
          if (event.target === document.activeElement) input(event.currentTarget.value);
          onCompositionEnd?.(event);
        }}
      />
      {state.open && (
        <div ref={popup} className="a-autocomplete__popup">
          <div
            id={listId}
            role="listbox"
            aria-label={suggestionsLabel}
            aria-busy={state.status === 'loading'}
          >
            {state.items.map((item, index) => (
              <div
                key={index}
                id={listId + '-' + index}
                role="option" tabIndex={-1}
                aria-selected={state.active === index}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(item)}
              >
                {item}
              </div>
            ))}
          </div>
          {state.status !== 'ready' && (
            <div role="status">
              {state.status === 'loading'
                ? loadingText
                : state.status === 'error'
                  ? errorText
                  : emptyText}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
