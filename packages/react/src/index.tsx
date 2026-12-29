import React, {
  Fragment,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Icon as IconifyIcon } from '@iconify/react';
import { runTransition } from '../../svelte/src/internal/transition.js';
import { attachOverlay } from '../../svelte/src/internal/overlay.js';
import { createPopperController } from '../../svelte/src/internal/popper.js';
import { connectFieldLabel, fieldAttrs, focusField } from '../../svelte/src/internal/fieldAttrs.js';
import { createValidation, normalizeRules } from '../../svelte/src/internal/validation.js';

import { sliderKeyValue, sliderValue } from '../../svelte/src/internal/slider.js';
import { observeInputSlots } from '../../svelte/src/internal/inputSlots.js';
import { followChat } from '../../svelte/src/internal/chat.js';
import { virtualRange } from '../../svelte/src/internal/virtualRange.js';
import { imageBackground, observeImage } from '../../svelte/src/internal/image.js';
import { otpIndex, otpInput, otpKeydown, otpLength, otpPaste, otpValue, selectOtpCell } from '../../svelte/src/internal/otp.js';
import { currentPage, pageCount, paginationPages, revealCurrent } from '../../svelte/src/internal/pagination.js';
import { activateOnKey, moveRadioFocus, observeTableScroll, radioButtonPosition, radioTabStop, scrollOnKey } from '../../svelte/src/internal/a11y.js';

import type {
  AChatMessage,
  ACheckboxGroupItem,
  ACheckboxGroupItemConfig,
  AListMenuConfig,
  AListMenuDisplayItem,
  AListMenuItemConfig,
  ASelectItems,
  ConfirmModalOptions,
  DropdownMenuItem,
  FormRuleItem,
  LoadingMaskShowOptions,
  MessageOptions,
  PopMenuItem,
  QrCodeErrorCorrectionLevel,
  RawVirtualListItem,
  TableColumn,
  TableRow,
  ToastItem,
  ToastOptions,
  ToastPlacement,
  ToastType,
  VirtualListItem as VirtualListDataItem,
} from './types';
import { FormItemContext, useControlField, useFieldClear } from './formItemContext';
import { positionListbox, revealOption } from '../../svelte/src/internal/listbox.js';
import { selectKeydown, selectState } from '../../svelte/src/internal/select.js';
import { Badge } from './components/Badge';
import { Breadcrumb } from './components/Breadcrumb';
import { InputNumber } from './components/InputNumber';
import { Autocomplete } from './components/Autocomplete';
import { Skeleton } from './components/Skeleton';

export { Badge, Breadcrumb, InputNumber, Autocomplete, Skeleton };
export * from './types';

export type AnyUIReactProps = {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  [key: string]: any;
};

const cx = (...items: Array<string | false | null | undefined>) => items.filter(Boolean).join(' ');

const formatStyleSize = (value: string | number | undefined) => {
  if (typeof value === 'number') return `${value}px`;
  if (typeof value === 'string' && /^\d+$/.test(value)) return `${value}px`;
  return value;
};


const formatGridSize = (value: string | number | undefined) =>
  typeof value === 'undefined' ? undefined : formatStyleSize(value);

const formatGridSpan = (value: number | string | undefined) => {
  if (value === 'auto') return 'auto';
  if (typeof value === 'string' && /^\d+$/.test(value) && Number(value) > 0) return `span ${value}`;
  return typeof value === 'number' && value > 0 ? `span ${value}` : undefined;
};

const gridJustifyMap: Record<string, string> = {
  start: 'start',
  center: 'center',
  end: 'end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
};

const normalizeQrCodeColor = (value: string) => {
  if (!value.startsWith('#')) {
    return value;
  }
  if (value.length === 4) {
    const [, r, g, b] = value;
    return '#' + r + r + g + g + b + b + 'ff';
  }
  if (value.length === 7) {
    return value + 'ff';
  }
  return value;
};

const resolveQrCodeModule = (qrcodeModule: any) =>
  'toString' in qrcodeModule ? qrcodeModule : qrcodeModule.default;

const pickDataAttrs = (props: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(props).filter(([key]) => key.startsWith('data-') || key.startsWith('aria-')));

const Icon = ({ icon, className }: { icon?: unknown; className?: string }) => {
  if (!icon) return null;
  return <IconifyIcon className={cx('a-icon', className)} aria-hidden="true" icon={icon as any} />;
};

const renderContent = (children: React.ReactNode, fallback?: React.ReactNode) =>
  children === undefined || children === null ? fallback : children;

const defaultMessageIcon: Record<string, string> = {
  default: '',
  success: 'ic:round-check-circle',
  warning: 'ph:warning-fill',
  info: 'fluent:info-24-filled',
  error: 'si-glyph:circle-error',
};

export const Button = forwardRef<HTMLDivElement, AnyUIReactProps>(function Button(
  {
    children,
    className,
    type = 'default',
    size = 'default',
    round = false,
    anim = false,
    disabled = false,
    fill = false,
    textShadow = false,
    icon,
    iconPosition = 'leading',
    loading = false,
    loadingIcon = 'quill:loading-spin',
    onClick,
    onKeyDown,
    onKeyUp,
    ...rest
  },
  ref,
) {
  const spacePressed = useRef(false);
  const hasContent = children !== undefined && children !== null;
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      role="button"
      tabIndex={disabled || loading ? -1 : 0}
      aria-disabled={disabled || loading}
      aria-busy={loading || undefined}
      style={rest.style}
      className={cx(
        'a-button',
        size !== 'default' && `a-button--${size}`,
        type && `a-button--${type}`,
        textShadow && 'a-button--text-shadow',
        round && 'a-button--round',
        fill && 'a-button--fill',
        anim && 'a-button--anim',
        disabled && 'a-button--disabled',
        icon && 'a-button--icon',
        icon && hasContent && iconPosition === 'leading' && !loading && 'a-button--icon-leading',
        icon && hasContent && iconPosition === 'trailing' && !loading && 'a-button--icon-trailing',
        loading && 'a-button--loading',
        className,
      )}
      onClick={(event) => {
        if (disabled || loading) return;
        onClick?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.target !== event.currentTarget || event.defaultPrevented) return;
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        if (event.key === ' ' && !event.repeat) spacePressed.current = !disabled && !loading;
        if (event.key === 'Enter' && !event.repeat && !disabled && !loading) event.currentTarget.click();
      }}
      onBlur={(event) => {
        spacePressed.current = false;
        rest.onBlur?.(event);
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        if (event.target !== event.currentTarget || event.key !== ' ' || !spacePressed.current) return;
        spacePressed.current = false;
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (!disabled && !loading) event.currentTarget.click();
      }}
    >
      {icon && iconPosition === 'leading' && !loading ? <Icon icon={icon} /> : null}
      {loading ? (
        <span className="a-button__loading">
          <span className="a-button__spinner">
            <Icon icon={loadingIcon} />
          </span>
        </span>
      ) : null}
      <span className="a-button__inner" style={{ opacity: loading ? 0 : 1 }}>
        {children}
      </span>
      {icon && iconPosition === 'trailing' && !loading ? <Icon icon={icon} /> : null}
    </div>
  );
});

export const Card = forwardRef<HTMLAnchorElement | HTMLDivElement, AnyUIReactProps>(function Card(
  { children, className, title = '', width = 240, clean = false, link = '', header, footer, ...rest },
  ref,
) {
  const Root = link ? 'a' : 'div';
  const hasHeader = !!title || !!header;
  const hasFooter = !!footer;
  return (
    <Root
      {...pickDataAttrs(rest)}
      ref={ref as React.Ref<HTMLAnchorElement & HTMLDivElement>}
      className={cx('a-card', link && 'a-card--has-link', clean && 'a-card--clean', className)}
      href={link || undefined}
      style={{ width: formatStyleSize(width), ...rest.style }}
    >
      {hasHeader ? (
        <div className="a-card-header">
          {title ? <span className="a-card-header__title">{title}</span> : null}
          {header}
        </div>
      ) : null}
      <div className={cx('a-card-body', !hasHeader && 'a-card-body--no-header', !hasFooter && 'a-card-body--no-footer')}>
        {children}
      </div>
      {hasFooter ? <div className="a-card-footer">{footer}</div> : null}
    </Root>
  );
});

export const ClickableText = forwardRef<HTMLSpanElement, AnyUIReactProps>(function ClickableText(
  { children, className, type = '', onClick, ...rest },
  ref,
) {
  return (
    <span
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-clickable-text', type && `a-clickable-text--${type}`, className)}
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => activateOnKey(event.nativeEvent, () => onClick?.(event))}
    >
      {children}
    </span>
  );
});

export const Checkbox = forwardRef<HTMLDivElement, AnyUIReactProps>(function Checkbox(
  { className, label, checkIcon = 'si-glyph:checked', modelValue = false, checked: checkedProp, onChange, onUpdateModelValue, ...rest },
  ref,
) {
  const [checked, setChecked] = useState(Boolean(checkedProp ?? modelValue));
  useEffect(() => setChecked(Boolean(checkedProp ?? modelValue)), [checkedProp, modelValue]);
  const control = useControlField(rest, () => {
    setChecked(false);
    onUpdateModelValue?.(false);
  }, Boolean(rest.grouped));
  const update = () => {
    const next = !checked;
    setChecked(next);
    onUpdateModelValue?.(next);
    onChange?.(next);
    control.notifyChange();
  };
  const content = label !== undefined && label !== null && label !== '' ? label : rest.children;
  const hasLabel = content !== undefined && content !== null && content !== '';
  return (
    <div
      {...pickDataAttrs(rest)}
      {...control.attributes}
      ref={ref}
      className={cx('a-checkbox', checked && 'a-checkbox--checked', hasLabel && 'a-checkbox--has-label', className)}
      style={rest.style}
      role="checkbox"
      tabIndex={0}
      aria-checked={checked}
      onClick={update}
      onKeyDown={(event) => activateOnKey(event.nativeEvent, update)}
    >
      <div className="a-checkbox-checker">{checked ? <Icon className="a-checkbox-checker__icon" icon={checkIcon} /> : null}</div>
      {hasLabel ? <div className="a-checkbox-label">{content}</div> : null}
    </div>
  );
});

export const CheckboxGroup = forwardRef<HTMLDivElement, AnyUIReactProps>(function CheckboxGroup(
  { className, items = [], modelValue, gap = 16, onUpdateModelValue, onChange, ...rest },
  ref,
) {
  const [selected, setSelected] = useState<Array<string | number>>(modelValue ?? []);
  useEffect(() => setSelected(modelValue ?? []), [modelValue]);
  const values = new Set(selected);
  const control = useControlField(rest, () => {
    setSelected([]);
    onUpdateModelValue?.([]);
  });
  const normalizedItems: ACheckboxGroupItem[] = items.map((item: ACheckboxGroupItemConfig) =>
    typeof item === 'object' && item !== null ? item : { label: item, value: item },
  );
  const toggle = (value: string | number, checked: boolean) => {
    const next = new Set(values);
    checked ? next.add(value) : next.delete(value);
    const nextValue = normalizedItems.filter((item) => next.has(item.value)).map((item) => item.value);
    setSelected(nextValue);
    onUpdateModelValue?.(nextValue);
    onChange?.(nextValue);
    control.notifyChange();
  };
  return (
    <div {...pickDataAttrs(rest)} {...control.attributes} role="group" ref={ref} className={cx('a-checkbox-group', className)}>
      {normalizedItems.map((item, index: number) => (
        <Checkbox
          grouped
          key={typeof item.value + String(item.value)}
          label={item.label}
          modelValue={values.has(item.value)}
          style={index !== normalizedItems.length - 1 ? { marginRight: formatStyleSize(gap) } : undefined}
          onChange={(checked: boolean) => toggle(item.value, checked)}
        />
      ))}
    </div>
  );
});

export const Radio = forwardRef<HTMLDivElement, AnyUIReactProps>(function Radio(
  { className, label = '', checked = false, tabIndex = 0, onChange, ...rest },
  ref,
) {
  const select = () => !checked && onChange?.(!checked);
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-radio', checked && 'a-radio--checked', className)}
      role="radio"
      tabIndex={tabIndex}
      aria-checked={checked}
      onClick={select}
      onKeyDown={(event) => activateOnKey(event.nativeEvent, select)}
    >
      <div className="a-radio-check">{checked ? <div className="a-radio-check__inner" /> : null}</div>
      {label !== '' && label != null ? <div className="a-radio__label">{label}</div> : null}
    </div>
  );
});

export const RadioGroup = forwardRef<HTMLDivElement, AnyUIReactProps>(function RadioGroup(
  { className, items = [], modelValue, onUpdateModelValue, onChange, ...rest },
  ref,
) {
  const [selected, setSelected] = useState(modelValue);
  const control = useControlField(rest, () => {
    setSelected(undefined);
    onUpdateModelValue?.(undefined);
    onChange?.(undefined);
  });
  useEffect(() => setSelected(modelValue), [modelValue]);
  const update = (value: string | number) => {
    setSelected(value);
    onUpdateModelValue?.(value);
    onChange?.(value);
    control.notifyChange();
  };
  // a radio group is a single tab stop; arrows move the selection
  const tabStop = radioTabStop(
    items.map((item: { value: string | number }) => item.value),
    selected,
  );
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-radio-group', className)}
      {...control.attributes}
      role="radiogroup"
      onKeyDown={(event) => moveRadioFocus(event.nativeEvent, event.currentTarget, '.a-radio')}
    >
      {items.map((item: { label: string; value: string | number }, index: number) => (
        <Radio
          key={typeof item.value + String(item.value)}
          label={item.label}
          checked={selected === item.value}
          tabIndex={index === tabStop ? 0 : -1}
          onChange={() => update(item.value)}
        />
      ))}
    </div>
  );
});

export const RadioButton = forwardRef<HTMLDivElement, AnyUIReactProps>(function RadioButton(
  { className, label, value, selected, modelValue, disabled = false, tabIndex = 0, onClick, ...rest },
  ref,
) {
  const checked = typeof selected === 'boolean' ? selected : value != null && (selected ?? modelValue) === value;
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-radio-button', checked && 'a-radio-button--selected', disabled && 'a-radio-button--disabled', className)}
      role="radio"
      tabIndex={disabled ? -1 : tabIndex}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      onClick={(event) => { if (!disabled) onClick?.(event, value); }}
      onKeyDown={(event) => { if (!disabled) activateOnKey(event.nativeEvent, () => onClick?.(event, value)); }}
    >
      {renderContent(label ?? rest.children ?? value)}
    </div>
  );
});

export const RadioButtonGroup = forwardRef<HTMLDivElement, AnyUIReactProps>(function RadioButtonGroup(
  { className, items = [], modelValue, size = 'default', onUpdateModelValue, onChange, ...rest },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState(modelValue);
  const control = useControlField(rest, () => {
    setSelected(undefined);
    onUpdateModelValue?.(undefined);
    onChange?.(undefined);
  });
  const [bgBlockPosition, setBgBlockPosition] = useState<{ width: number; left: number } | undefined>();
  const setContainerRef = (node: HTMLDivElement | null) => {
    containerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as any).current = node;
  };
  const updatePositionForValue = (value: string | number | undefined) => {
    if (typeof value === 'undefined' || value === null) {
      setBgBlockPosition(undefined);
      return;
    }
    const index = items.findIndex((item: { value: string | number }) => item.value === value);
    const container = containerRef.current;
    const button = container?.querySelectorAll<HTMLElement>('.a-radio-button')[index];
    setBgBlockPosition(radioButtonPosition(button));
  };
  useEffect(() => setSelected(modelValue), [modelValue]);
  useLayoutEffect(() => updatePositionForValue(selected), [selected, items, rest.round, size]);
  // keep the highlight on the selected button when button widths change after
  // the first measurement (web font swap, container resize)
  const syncHighlightRef = useRef(() => {});
  syncHighlightRef.current = () => {
    if (typeof selected !== 'undefined' && selected !== null) updatePositionForValue(selected);
  };
  useEffect(() => {
    const buttons = containerRef.current?.querySelector('.a-radio-button-group__buttons');
    if (!buttons || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => syncHighlightRef.current());
    observer.observe(buttons);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);
  const update = (value: string | number) => {
    setSelected(value);
    onUpdateModelValue?.(value);
    onChange?.(value);
    control.notifyChange();
  };
  // the segmented control is a single tab stop; arrows move the selection
  const buttonTabStop = radioTabStop(
    items.map((item: { value: string | number }) => item.value),
    selected,
  );
  const bgBlockStyle = bgBlockPosition
    ? { opacity: 1, transform: `translateX(${bgBlockPosition.left}px) scale(1)`, width: `${bgBlockPosition.width}px` }
    : { opacity: 0, transform: 'scale(0.4)' };
  return (
    <div
      ref={setContainerRef}
      className={cx(
        'a-radio-button-group',
        rest.round && 'a-radio-button-group--round',
        size !== 'default' && `a-radio-button-group--${size}`,
        bgBlockPosition && 'a-radio-button-group--animated',
        className,
      )}
    >
      <div
        className="a-radio-button-group__buttons"
        {...pickDataAttrs(rest)}
        {...control.attributes}
        role="radiogroup"
        onKeyDown={(event) => moveRadioFocus(event.nativeEvent, event.currentTarget, '.a-radio-button')}
      >
        {items.map((item: { label: string; value: string | number }, index: number) => (
          <RadioButton
            key={typeof item.value + String(item.value)}
            label={item.label}
            value={item.value}
            selected={selected}
            tabIndex={index === buttonTabStop ? 0 : -1}
            onClick={() => update(item.value)}
          />
        ))}
        <div className="a-radio-button-group__bg" aria-hidden="true" style={bgBlockStyle} />
      </div>
    </div>
  );
});

export const Input = forwardRef<HTMLInputElement, AnyUIReactProps>(function Input(
  {
    className,
    modelValue = '',
    width = '100%',
    size = 'default',
    round = false,
    borderless = false,
    disabled = false,
    readonly = false,
    editable = true,
    measureSlots = true,
    prefix,
    postfix,
    postButton,
    onUpdateModelValue,
    onInput,
    onChange,
    onSubmit,
    onBlur,
    ...rest
  },
  ref,
) {
  const wrapper = useRef<HTMLDivElement>(null);
  const hasPrefix = Boolean(prefix);
  const hasPostfix = Boolean(postfix && !postButton);
  const hasButton = Boolean(postButton);
  useLayoutEffect(
    () => observeInputSlots(wrapper.current, measureSlots, size),
    [measureSlots, size, hasPrefix, hasPostfix, hasButton],
  );
  const [value, setValue] = useState(String(modelValue ?? ''));
  const formItem = useContext(FormItemContext);
  useEffect(() => setValue(String(modelValue ?? '')), [modelValue]);
  useFieldClear(formItem?.clearSignal, () => {
    setValue('');
    onUpdateModelValue?.('');
    onChange?.('');
  });
  return (
    <div
      ref={wrapper}
      className={cx(
        'a-input',
        size === 'small' && 'a-input--small',
        size === 'large' && 'a-input--large',
        round && 'a-input--round',
        borderless && 'a-input--borderless',
        hasPrefix && 'a-input--has-prefix',
        hasPostfix && 'a-input--has-postfix',
        hasButton && 'a-input--has-post-button',
        disabled && 'a-input--disabled',
        readonly && 'a-input--readonly',
        className,
      )}
      style={{ width: formatStyleSize(width), ...rest.style }}
    >
      {prefix ? <div className="a-input__prefix" style={{ paddingLeft: rest.prefixPadding }}>{prefix}</div> : null}
      <input
        {...pickDataAttrs(rest)}
        {...fieldAttrs(formItem, rest)}
        ref={ref}
        name={rest.name}
        required={rest.required}
        autoFocus={rest.autoFocus}
        tabIndex={rest.tabIndex}
        inputMode={rest.inputMode}
        form={rest.form}
        onFocus={rest.onFocus}
        onKeyUp={rest.onKeyUp}
        className="a-input__inner"
        style={{ paddingLeft: rest.leftPadding, paddingRight: rest.rightPadding }}
        value={value}
        disabled={disabled}
        readOnly={readonly || rest.readOnly || !editable}
        placeholder={rest.placeholder}
        type={rest.type}
        pattern={rest.pattern}
        step={rest.step}
        max={rest.max}
        min={rest.min}
        maxLength={rest.maxLength ?? rest.maxlength}
        minLength={rest.minLength ?? rest.minlength}
        autoComplete={rest.autoComplete ?? rest.autocomplete ?? 'off'}
        onInput={(event) => {
          const next = event.currentTarget.value;
          setValue(next);
          onUpdateModelValue?.(next);
          onInput?.(event);
        }}
        onChange={(event) => {
          onChange?.(event.currentTarget.value, event);
          formItem?.notifyChange();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          formItem?.notifyBlur();
        }}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          if (event.key === 'Enter' && !event.defaultPrevented && !event.nativeEvent.isComposing && event.keyCode !== 229) {
            onSubmit?.(event.currentTarget.value);
          }
        }}
      />
      {postButton ? <div className="a-input__post-button">{postButton}</div> : postfix ? <div className="a-input__postfix" style={{ paddingRight: rest.postfixPadding }}>{postfix}</div> : null}
    </div>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, AnyUIReactProps>(function Textarea(
  { className, modelValue = '', width = '100%', height, onUpdateModelValue, onInput, onChange, onSubmit, onBlur, ...rest },
  ref,
) {
  const [value, setValue] = useState(String(modelValue ?? ''));
  const formItem = useContext(FormItemContext);
  useEffect(() => setValue(String(modelValue ?? '')), [modelValue]);
  useFieldClear(formItem?.clearSignal, () => {
    setValue('');
    onUpdateModelValue?.('');
    onChange?.('');
  });
  const isResizable = !rest.disableResizeCorner && Boolean(rest.resizable);
  return (
    <div
      className={cx(
        'a-textarea',
        rest.borderless && 'a-textarea--borderless',
        isResizable && 'a-textarea--resizable',
        rest.disableResizeCorner && 'a-textarea--not-resizable',
        className,
      )}
      style={{ width: formatStyleSize(width), height: formatStyleSize(height), ...rest.style }}
    >
      {rest.before}
      <textarea
        {...pickDataAttrs(rest)}
        {...fieldAttrs(formItem, rest)}
        ref={ref}
        name={rest.name}
        required={rest.required}
        autoFocus={rest.autoFocus}
        tabIndex={rest.tabIndex}
        inputMode={rest.inputMode}
        form={rest.form}
        onFocus={rest.onFocus}
        onKeyUp={rest.onKeyUp}
        className="a-textarea__inner"
        value={value}
        placeholder={rest.placeholder}
        disabled={rest.disabled}
        readOnly={rest.readonly || rest.readOnly}
        rows={rest.rows}
        cols={rest.cols}
        maxLength={rest.maxLength ?? rest.maxlength}
        minLength={rest.minLength ?? rest.minlength}
        autoComplete={rest.autoComplete ?? rest.autocomplete ?? 'off'}
        spellCheck={rest.spellCheck ?? rest.spellcheck}
        wrap={rest.wrap}
        onInput={(event) => {
          const next = event.currentTarget.value;
          setValue(next);
          onUpdateModelValue?.(next);
          onInput?.(event);
        }}
        onChange={(event) => {
          onChange?.(event.currentTarget.value, event);
          formItem?.notifyChange();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          formItem?.notifyBlur();
        }}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          if (event.key === 'Enter' && !event.defaultPrevented && !event.nativeEvent.isComposing && event.keyCode !== 229) {
            onSubmit?.(event.currentTarget.value);
          }
        }}
      />
      {rest.after}
    </div>
  );
});

export const Select = forwardRef<HTMLDivElement, AnyUIReactProps>(function Select(
  {
    className,
    items = [] as ASelectItems,
    modelValue = '',
    placeholder = '',
    disabled = false,
    multiple = false,
    expandIcon = 'ic:outline-expand-more',
    onUpdateModelValue,
    onChange,
    onBlur,
    ...rest
  },
  ref,
) {
  const [value, setValue] = useState(modelValue);
  const [active, move] = useState(-1);
  const formItem = useContext(FormItemContext);
  const control = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const dropdownId = useId();
  const label = rest['aria-label'] || placeholder || 'Select';
  const state = selectState(items, value, multiple);
  const expanded = !disabled && active >= 0 && active < items.length;
  const last = state.chosen.at(-1);
  useEffect(() => setValue(modelValue), [modelValue]);
  useFieldClear(formItem?.clearSignal, () => {
    const empty = multiple ? [] : '';
    move(-1);
    setValue(empty);
    onUpdateModelValue?.(empty);
    onChange?.(empty);
  });
  useLayoutEffect(() => {
    if (popup.current) return positionListbox(popup.current);
    if (!expanded) move(-1);
  }, [expanded]);
  useLayoutEffect(() => revealOption(popup.current, active), [active]);
  const choose = (key: string | number) => {
    if (disabled) return;
    const next = state.toggle(key);
    setValue(next);
    if (!multiple) move(-1);
    control.current?.focus({ preventScroll: true });
    onUpdateModelValue?.(next);
    onChange?.(next);
    formItem?.notifyChange();
  };
  return (
    <div ref={ref} className={cx('a-select__wrapper', rest.round && 'a-select__wrapper--round', className)}
      style={{ width: formatStyleSize(rest.width ?? '100%'), ...rest.style }}>
      <div className={cx('a-input a-select__inner a-input--has-postfix',
        rest.size === 'small' && 'a-input--small', rest.size === 'large' && 'a-input--large',
        rest.round && 'a-input--round', disabled && 'a-input--disabled')}>
        <input
          {...pickDataAttrs(rest)}
          ref={control}
          {...fieldAttrs(formItem, rest, multiple && state.chosen.length ? dropdownId + '-tags' : undefined)}
          className="a-select a-input__inner"
          role="combobox"
          readOnly
          autoComplete="off"
          value={state.text}
          placeholder={multiple && state.chosen.length ? '' : placeholder}
          disabled={disabled}
          aria-label={label}
          aria-expanded={expanded}
          aria-controls={expanded ? dropdownId : undefined}
          aria-activedescendant={expanded ? dropdownId + '-' + active : undefined}
          onClick={() => move(expanded ? -1 : items.length ? Math.max(0, state.first) : -1)}
          onKeyDown={(event) => selectKeydown(event.nativeEvent, active, items.length, state.first,
            move, (index) => choose(items[index].value), multiple && last ? () => choose(last.value) : undefined)}
          onBlur={(event) => {
            move(-1);
            onBlur?.(event);
            formItem?.notifyBlur();
          }}
        />
        <div className="a-input__postfix">
          <Icon className={cx('a-select__icon', expanded && 'a-select__icon--expanded')} icon={expandIcon} />
        </div>
        {multiple && state.chosen.length ? (
          <div className="a-select__tags" id={dropdownId + '-tags'}>
            {state.chosen.map((item) => (
              <span key={typeof item.value + ':' + item.value} className="a-select__tag">
                <span className="a-select__tag-text">{item.text}</span>
                <button type="button" tabIndex={-1} disabled={disabled} className="a-select__tag-close"
                  aria-label={'Remove ' + item.text} onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(item.value)}>
                  <Icon icon="ic:round-close" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {expanded && (
        <div ref={popup} id={dropdownId} className="a-select-dropdown__wrapper" role="listbox" tabIndex={-1}
          aria-label={label} aria-multiselectable={multiple || undefined} onMouseDown={(event) => event.preventDefault()}>
          <div className="a-select-dropdown">
            {items.map((item: ASelectItems[number], index: number) => (
              <div key={typeof item.value + ':' + item.value} id={dropdownId + '-' + index}
                className={cx('a-select-dropdown__item', state.selected.has(item.value) && 'a-select-dropdown__item--selected',
                  active === index && 'a-select-dropdown__item--active')}
                role="option" tabIndex={-1} aria-selected={state.selected.has(item.value)}
                onClick={() => choose(item.value)}>
                <span className="a-select-dropdown__item-text">{item.text}</span>
                {multiple && state.selected.has(item.value) && <Icon className="a-select-dropdown__item-check" icon="ic:round-check" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

export const Tag = forwardRef<HTMLDivElement, AnyUIReactProps>(function Tag(
  { children, className, round = false, size = 'default', color = '', bgColor = '', ...rest },
  ref,
) {
  const backgroundColor = bgColor || (color ? `color-mix(in srgb, ${color} 12%, transparent)` : undefined);
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-tag', round && 'a-tag--round', size && `a-tag--${size}`, (color || bgColor) && 'a-tag--custom-color', className)}
      style={{ backgroundColor, color: color || undefined, ...rest.style }}
    >
      {children}
    </div>
  );
});

export const GradientText = forwardRef<HTMLSpanElement, AnyUIReactProps>(function GradientText(
  { children, className, gradient = '', reverseGradient = false, size = '', primaryColor = 'var(--a-primary-text, var(--primary))', secondaryColor = 'var(--a-secondary-text, var(--secondary))', splitPercent = 30, glow = false, ...rest },
  ref,
) {
  const background =
    gradient ||
    (!reverseGradient
      ? `linear-gradient(90deg, ${primaryColor}, ${secondaryColor} ${splitPercent}%, ${secondaryColor} 100%)`
      : `linear-gradient(90deg, ${secondaryColor}, ${primaryColor} ${splitPercent}%, ${primaryColor} 100%)`);
  return (
    <span ref={ref} className={cx('a-gradient-text', glow && 'a-gradient-text--glow', className)} style={{ background, fontSize: formatStyleSize(size), ...rest.style }}>
      {children}
    </span>
  );
});

const getNameInitials = (value?: string) => {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return '';
  const words = trimmed.split(/\s+/);
  if (words.length >= 2) return (String(Array.from(words[0])[0]) + String(Array.from(words[1])[0])).toUpperCase();
  return Array.from(trimmed).slice(0, 2).join('').toUpperCase();
};

export const Avatar = forwardRef<HTMLImageElement, AnyUIReactProps>(function Avatar(
  { className, src, alt, size = 'medium', width, round = false, name = '', fallback, onError, ...rest },
  ref,
) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  const pixelSize = typeof size === 'number' ? size : ({ xlarge: 64, large: 48, medium: 32, small: 24, xsmall: 16 } as Record<string, number>)[size] ?? 32;
  const avatarWidth = formatStyleSize(width ?? pixelSize);
  const numericSize =
    typeof width === 'number'
      ? width
      : typeof width === 'string' && !Number.isNaN(Number.parseFloat(width))
        ? Number.parseFloat(width)
        : pixelSize;
  const initials = getNameInitials(name);
  const fallbackNode =
    fallback ??
    (initials ? (
      <span className="a-avatar__initials" style={{ fontSize: Math.round(numericSize * 0.4) }}>
        {initials}
      </span>
    ) : null);
  const showImage = Boolean(src) && !failed;
  return (
    <div className={cx('a-avatar', className)} style={{ width: avatarWidth, height: avatarWidth, borderRadius: round ? '50%' : '8px', overflow: 'hidden', ...rest.style }}>
      {showImage ? (
        <img
          {...pickDataAttrs(rest)}
          ref={ref}
          src={src}
          alt={alt ?? name ?? ''}
          loading="lazy"
          onError={(event) => {
            setFailed(true);
            onError?.(event);
          }}
        />
      ) : (
        fallbackNode
      )}
    </div>
  );
});

export const Image = forwardRef<HTMLDivElement, AnyUIReactProps>(function Image(
  { className, src, alt, width = '100%', height = '100%', size = 'cover', position = 'center',
    repeat = 'no-repeat', loading, error, threshold = 0.2, ...rest },
  ref,
) {
  const container = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => container.current as HTMLDivElement);
  const [loaded, setLoaded] = useState<boolean>();
  useLayoutEffect(() => {
    setLoaded(undefined);
    return observeImage(container.current, src, threshold, setLoaded);
  }, [src, threshold]);
  return (
    <div {...pickDataAttrs(rest)} ref={container} className={cx('a-image', className)} data-src={src}
      style={{ width: formatStyleSize(width), height: formatStyleSize(height), ...rest.style }}>
      {loaded && src ? (
        <div className="a-image__pic" role={alt ? 'img' : undefined} aria-label={alt || undefined}
          style={{ backgroundImage: imageBackground(src), backgroundSize: size, backgroundPosition: position, backgroundRepeat: repeat }} />
      ) : src && loaded === undefined ? (
        <div className="a-image__loading">{loading}</div>
      ) : (
        <div className="a-image__error">{error}</div>
      )}
    </div>
  );
});

export const Loading = () => (
  <div className="a-loading-wrapper">
    <span className="a-loading">
      {[0, 1, 2, 3].map((item) => (
        <i key={item} className={cx('a-loading-circle', `a-loading-circle__${item + 1}`, `a-loading-circle-${item + 1}`)} />
      ))}
    </span>
  </div>
);

export const Spinner = forwardRef<HTMLSpanElement, AnyUIReactProps>(function Spinner({ className, icon = '', ...rest }, ref) {
  return (
    <span {...pickDataAttrs(rest)} ref={ref} className={cx('a-spinner', className)}>
      {icon ? (
        <Icon className="a-spinner__inner" icon={icon} />
      ) : (
        <svg className="a-spinner__inner" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" pathLength="100" strokeDasharray="75 100" />
        </svg>
      )}
    </span>
  );
});

export const Empty = forwardRef<HTMLDivElement, AnyUIReactProps>(function Empty({ className, text, icon = 'iconoir:file-not-found', children, ...rest }, ref) {
  return (
    <div {...pickDataAttrs(rest)} ref={ref} className={cx('a-empty', className)}>
      <div className="a-empty__figure">
        <Icon className="a-empty__icon" icon={icon} />
      </div>
      {text ? <span className="a-empty__text">{text}</span> : null}
      {children !== undefined && children !== null ? (
        <div className="a-empty__actions">{children}</div>
      ) : null}
    </div>
  );
});

// matches the Vue ACollapse transition duration (var(--anim-duration, 200ms))
const COLLAPSE_TRANSITION_DURATION = 200;

export const Collapse = forwardRef<HTMLDivElement, AnyUIReactProps>(function Collapse(
  { children, className, visible = false, direction = 'vertical', alwaysRender = false, renderWaitTime = 100, ...rest },
  ref,
) {
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [collapsed, setCollapsed] = useState(!visible);
  const [rendered, setRendered] = useState(visible);
  const [sizeStyle, setSizeStyle] = useState<React.CSSProperties | undefined>(undefined);
  const firstRef = useRef(true);
  const setElementRef = (node: HTMLDivElement | null) => {
    elementRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as any).current = node;
  };
  const measure = (collapsedSize: boolean) => {
    const element = elementRef.current;
    if (!element) return undefined;
    const size =
      direction === 'vertical'
        ? element[collapsedSize ? 'clientHeight' : 'scrollHeight']
        : element[collapsedSize ? 'clientWidth' : 'scrollWidth'];
    return direction === 'vertical' ? { maxHeight: `${size}px` } : { maxWidth: `${size}px` };
  };
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return undefined;
    }
    let raf = 0;
    let animeTimeout: number | undefined;
    let renderTimeout: number | undefined;
    if (visible) {
      setRendered(true);
      // wait a frame so a freshly mounted element can be measured while still collapsed
      raf = requestAnimationFrame(() => {
        setSizeStyle(measure(false));
        setCollapsed(false);
        animeTimeout = window.setTimeout(() => setSizeStyle(undefined), COLLAPSE_TRANSITION_DURATION);
      });
    } else {
      // pin the current size so the transition has an explicit starting point
      setSizeStyle(measure(true));
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(() => {
          setSizeStyle(undefined);
          setCollapsed(true);
        });
      });
      renderTimeout = window.setTimeout(
        () => setRendered(false),
        COLLAPSE_TRANSITION_DURATION + renderWaitTime,
      );
    }
    return () => {
      cancelAnimationFrame(raf);
      if (animeTimeout) window.clearTimeout(animeTimeout);
      if (renderTimeout) window.clearTimeout(renderTimeout);
    };
  }, [visible, direction, renderWaitTime]);
  if (!rendered && !alwaysRender) return null;
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={setElementRef}
      inert={!visible}
      className={cx('a-collapse', collapsed && `a-collapse--collapsed-${direction}`, className)}
      style={{ ...sizeStyle, ...rest.style }}
    >
      {children}
    </div>
  );
});

export const Float = forwardRef<HTMLDivElement, AnyUIReactProps>(function Float(
  { children, className, visible = false, zIndex = 1000, width = 800, padding, round = false, centered = false, top = 96, onClose, onUpdateVisible, ...rest },
  ref,
) {
  if (!visible) return null;
  const close = () => {
    onClose?.();
    onUpdateVisible?.(false);
  };
  return (
    <div ref={ref} className={cx('a-float', centered && 'a-float--centered', round && 'a-float--round', className)} style={{ zIndex }}>
      <div className="a-float__mask" onClick={close} />
      <div className="a-float__content" style={{ width: formatStyleSize(width), padding: formatStyleSize(padding), marginTop: centered ? undefined : formatStyleSize(top), ...rest.style }}>
        {children}
      </div>
    </div>
  );
});

function useOverlay(
  ref: React.ForwardedRef<HTMLDivElement>,
  rendered: boolean,
  active: boolean,
  portal: boolean,
  options: Parameters<typeof attachOverlay>[1],
) {
  const root = useRef<HTMLDivElement>(null);
  const close = useRef(options.close);
  const { modal, order, lock, target } = options;
  useImperativeHandle(ref, () => root.current!, [rendered, portal]);
  useLayoutEffect(() => { close.current = options.close; });
  useLayoutEffect(() => {
    if (!active || !rendered || !root.current) return;
    return attachOverlay(root.current, { modal, order, lock, target, close: () => close.current() });
  }, [rendered, active, portal, modal, order, lock, target]);
  return root;
}

export const Drawer = forwardRef<HTMLDivElement, AnyUIReactProps>(function Drawer(
  {
    children,
    className,
    drawerClass,
    maskClass,
    bodyClass,
    modelValue = false,
    appendToBody = true,
    withMask = true,
    position = 'left',
    width = '30%',
    zIndex = 100,
    maskZIndex,
    lockScroll = true,
    lockTarget,
    glassOpacity = 1,
    transitionName,
    onUpdateModelValue,
    ...rest
  },
  ref,
) {
  const [rendered, transitionClass] = useVueTransition(transitionName || 'a-drawer', modelValue, 240);
  const wrapper = useOverlay(ref, rendered, modelValue, appendToBody, {
    modal: withMask, order: zIndex, lock: lockScroll, target: lockTarget,
    close: () => onUpdateModelValue?.(false),
  });
  const opacity = Math.max(0, Math.min(1, Number(glassOpacity)));
  const backgroundColor = opacity < 1
    ? `color-mix(in srgb, var(--a-surface, var(--bg)) ${opacity * 100}%, transparent)`
    : undefined;
  const node = rendered ? (
    <div
      ref={wrapper}
      aria-label="Drawer"
      {...pickDataAttrs(rest)}
      aria-modal={withMask || undefined}
      tabIndex={-1}
      inert={!modelValue}
      className={cx('a-drawer', `a-drawer--${position}`, transitionClass, drawerClass, className)}
      role="dialog"
      onClick={(event) => event.stopPropagation()}
    >
      {withMask ? (
        <div
          className={cx('a-drawer__mask', appendToBody && 'a-drawer__mask--outside', maskClass)}
          style={{ zIndex: maskZIndex || zIndex - 1 }}
          onClick={() => onUpdateModelValue?.(false)}
        />
      ) : null}
      <div
        className={cx('a-drawer__body', appendToBody && 'a-drawer__body--outside', bodyClass)}
        style={{ width: formatStyleSize(width), zIndex, backgroundColor, ...rest.style }}
      >
        {children}
      </div>
    </div>
  ) : null;
  return appendToBody && typeof document !== 'undefined' ? createPortal(node, document.body) : node;
});

export const Split = forwardRef<HTMLDivElement, AnyUIReactProps>(function Split(
  { className, height = 2, color = 'var(--line)', margin = 12, round = false, ...rest },
  ref,
) {
  const formattedMargin = formatStyleSize(margin);
  const formattedHeight = formatStyleSize(height);
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-split', className)}
      style={{
        height: formattedHeight,
        backgroundColor: color,
        marginTop: formattedMargin,
        marginBottom: formattedMargin,
        borderRadius: round ? `calc(${formattedHeight} / 2)` : undefined,
        ...rest.style,
      }}
    />
  );
});

export const Step = forwardRef<HTMLDivElement, AnyUIReactProps>(function Step({ className, steps = 2, current = 1, finishColor, ...rest }, ref) {
  const displaySteps = Array.isArray(steps) ? steps : new Array(steps).fill(null);
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-step', className)}
      style={{ ...(finishColor ? ({ ['--a-step-finish' as any]: finishColor } as Record<string, string>) : null), ...rest.style }}
    >
      <div className="a-step__lines">
        {displaySteps.slice(0, -1).map((_: string | null, index: number) => (
          <div key={index} className={cx('a-step__line', index + 1 < current && 'a-step__line--active')} />
        ))}
      </div>
      <div className="a-step__content">
        {displaySteps.map((item: string | null, index: number) => (
          <div key={index} className={cx('a-step-item', current === index + 1 && 'a-step-item--current', index + 1 < current && 'a-step-item--completed')}>
            <div className="a-step-item__circle">{index + 1}</div>
            {item ? <div className="a-step-item__name">{item}</div> : null}
          </div>
        ))}
      </div>
    </div>
  );
});

export const Switch = forwardRef<HTMLSpanElement, AnyUIReactProps>(function Switch(
  { className, modelValue = false, disabled = false, onUpdateModelValue, onChange, ...rest },
  ref,
) {
  const [checked, setChecked] = useState(Boolean(modelValue));
  useEffect(() => setChecked(Boolean(modelValue)), [modelValue]);
  const control = useControlField(rest, () => {
    setChecked(false);
    onUpdateModelValue?.(false);
  });
  const update = () => {
    if (disabled) return;
    const next = !checked;
    setChecked(next);
    onUpdateModelValue?.(next);
    onChange?.(next);
    control.notifyChange();
  };
  const handleKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) update();
    }
  };
  return (
    <span
      {...pickDataAttrs(rest)}
      {...control.attributes}
      ref={ref}
      role="switch"
      dir={rest.dir}
      tabIndex={disabled ? -1 : 0}
      aria-checked={checked}
      aria-disabled={disabled}
      className={cx('a-switch', checked && 'a-switch--checked', disabled && 'a-switch--disabled', className)}
      onClick={update}
      onKeyDown={handleKeyDown}
    />
  );
});

type FormContextValue = {
  modelValue?: Record<string, unknown>;
  rules?: Record<string, FormRuleItem[]>;
  labelWidth?: string | number;
  validation?: Record<string, { isValid: boolean; message: string }>;
  clearSignals?: Record<string, number>;
  clearAllSignal?: number;
  validateField?: (field: string) => Promise<boolean>;
  clearField?: (field: string) => Promise<void>;
};

const FormContext = createContext<FormContextValue>({});
const ListViewContext = createContext<{ type?: string; itemHeight?: string | number }>({});

export const Form = forwardRef<any, AnyUIReactProps>(function Form({ children, className, modelValue, rules, layout = 'default', labelWidth = '20%', ...rest }, ref) {
  const [validation, setValidation] = useState<Record<string, { isValid: boolean; message: string }>>({});
  const [clearSignals, setClearSignals] = useState<Record<string, number>>({});
  const [clearAllSignal, setClearAllSignal] = useState(0);
  const normalizedRules = useMemo(() => normalizeRules(rules), [rules]);
  const [validator] = useState(() => createValidation((updates) => {
    setValidation((current) => ({ ...current, ...updates }));
  }));
  const validate = () => validator.validate(modelValue, normalizedRules);
  const validateField = (field: string) => validator.validate(modelValue, normalizedRules, field);
  const clearValidation = async (field?: string) => {
    validator.clear(normalizedRules, field);
  };
  const clearField = async (field: string) => {
    setClearSignals((current) => ({ ...current, [field]: (current[field] ?? 0) + 1 }));
    await clearValidation(field);
  };
  const clearFields = async () => {
    setClearAllSignal((current) => current + 1);
    await clearValidation();
  };
  useImperativeHandle(ref, () => ({
    validate,
    validateField,
    clearField,
    clearFields,
    clearValidation,
  }), [validate, validateField, clearField, clearFields, clearValidation]);
  return (
    <FormContext.Provider value={{ modelValue, rules: normalizedRules, labelWidth, validation, clearSignals, clearAllSignal, validateField, clearField }}>
      <div {...pickDataAttrs(rest)} className={cx('a-form', layout === 'inline' && 'a-form--inline', className)}>
        {children}
      </div>
    </FormContext.Provider>
  );
});

export const FormItem = forwardRef<HTMLDivElement, AnyUIReactProps>(function FormItem({ children, className, label = '', field, prop, isValid = true, invalid = false, invalidMessage = '', ...rest }, ref) {
  const form = useContext(FormContext);
  const fieldName = prop ?? field;
  const id = 'a-field-' + useId();
  const labelId = label ? id + '-label' : undefined;
  const labelRef = useRef<HTMLLabelElement>(null);
  const inputId = rest.htmlFor || rest.for || undefined;
  useLayoutEffect(() => connectFieldLabel(labelRef.current, id, inputId), [labelId, id, inputId]);
  const formValidation = fieldName ? form.validation?.[fieldName] : undefined;
  const valid = Boolean(isValid) && !invalid && (formValidation?.isValid !== false);
  const message = invalidMessage || formValidation?.message || '';
  const itemRules = fieldName ? form.rules?.[fieldName] : undefined;
  const [validationRequest, setValidationRequest] = useState(0);
  const handledRequest = useRef(0);
  useLayoutEffect(() => {
    if (validationRequest === handledRequest.current) return;
    handledRequest.current = validationRequest;
    if (fieldName) void form.validateField?.(fieldName);
  }, [validationRequest, fieldName, form.validateField]);
  const notifyChange = () => {
    if (fieldName && itemRules?.some((item) => item.triggerType === 'change')) setValidationRequest((request) => request + 1);
  };
  const notifyBlur = () => {
    if (fieldName && itemRules?.some((item) => item.triggerType === 'blur')) setValidationRequest((request) => request + 1);
  };
  const clearSignal = (fieldName ? form.clearSignals?.[fieldName] ?? 0 : 0) + (form.clearAllSignal ?? 0);
  return (
    <FormItemContext.Provider value={{
      field: fieldName, clearSignal, notifyChange, notifyBlur,
      labelId, errorId: valid ? undefined : id + '-error',
    }}>
      <div {...pickDataAttrs(rest)} ref={ref} className={cx('a-form-item', !valid && 'a-form-item--invalid', className)} data-field={fieldName || undefined}>
        <div className="a-form-item-inner">
          {label ? (
            <label ref={labelRef} id={labelId} htmlFor={inputId} onClick={focusField} className="a-form-item-inner__label" style={{ width: formatStyleSize(form.labelWidth) }}>
              <span>{label}</span>
            </label>
          ) : null}
          <div className="a-form-item-inner__content">{children}</div>
        </div>
        {!valid ? (
          <div className="a-form-item-invalid">
            {label ? <div className="a-form-item-invalid__placeholder" style={{ width: formatStyleSize(form.labelWidth) }} /> : null}
            <div id={id + '-error'} role="alert" className="a-form-item-invalid__msg">{message}</div>
          </div>
        ) : null}
      </div>
    </FormItemContext.Provider>
  );
});

export const Layout = forwardRef<HTMLDivElement, AnyUIReactProps>(function Layout({ children, className, direction, fit = false, hasSide = false, ...rest }, ref) {
  return (
    <div {...pickDataAttrs(rest)} ref={ref} className={cx('a-layout', fit && 'a-layout--fill', (hasSide || direction === 'horizontal') && 'a-layout--has-side', direction === 'vertical' && 'a-layout--vertical', className)}>
      {children}
    </div>
  );
});

export const Header = forwardRef<HTMLElement, AnyUIReactProps>(function Header({ children, className, height = '', ...rest }, ref) {
  return (
    <header {...pickDataAttrs(rest)} ref={ref} className={cx('a-layout-inner', 'a-header', className)} style={{ height: formatStyleSize(height), ...rest.style }}>
      {children}
    </header>
  );
});

export const Content = forwardRef<HTMLElement, AnyUIReactProps>(function Content({ children, className, ...rest }, ref) {
  return (
    <main {...pickDataAttrs(rest)} ref={ref} className={cx('a-layout-inner', 'a-content', className)}>
      {children}
    </main>
  );
});

export const Footer = forwardRef<HTMLElement, AnyUIReactProps>(function Footer({ children, className, height = '', ...rest }, ref) {
  return (
    <footer {...pickDataAttrs(rest)} ref={ref} className={cx('a-layout-inner', 'a-footer', className)} style={{ height: formatStyleSize(height), ...rest.style }}>
      {children}
    </footer>
  );
});

export const Side = forwardRef<HTMLElement, AnyUIReactProps>(function Side({ children, className, width = 300, noDefault = false, ...rest }, ref) {
  const sideStyle = noDefault && !width ? rest.style : { width: formatStyleSize(width), ...rest.style };
  return (
    <div {...pickDataAttrs(rest)} ref={ref as any} className={cx('a-layout-inner', 'a-side', className)} style={sideStyle}>
      {children}
    </div>
  );
});


export const Grid = forwardRef<HTMLDivElement, AnyUIReactProps>(function Grid(
  {
    children,
    className,
    columns = 24,
    gap = 16,
    rowGap,
    columnGap,
    align = 'stretch',
    justify = 'start',
    minColWidth = 0,
    stretch = true,
    ...rest
  },
  ref,
) {
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-grid', stretch && 'a-grid--stretch', className)}
      style={{
        '--a-grid-columns': columns,
        '--a-grid-gap': formatGridSize(gap),
        '--a-grid-row-gap': formatGridSize(rowGap ?? gap),
        '--a-grid-column-gap': formatGridSize(columnGap ?? gap),
        '--a-grid-align': align,
        '--a-grid-justify': gridJustifyMap[justify] ?? justify,
        '--a-grid-min-col-width': formatGridSize(minColWidth),
        ...rest.style,
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
});

export const GridRow = forwardRef<HTMLDivElement, AnyUIReactProps>(function GridRow(
  {
    children,
    className,
    columns = 24,
    gap = 16,
    rowGap,
    columnGap,
    align = 'stretch',
    justify = 'start',
    minColWidth = 0,
    stretch = true,
    ...rest
  },
  ref,
) {
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-grid-row', stretch && 'a-grid-row--stretch', className)}
      style={{
        '--a-grid-columns': columns,
        '--a-grid-gap': formatGridSize(gap),
        '--a-grid-row-gap': formatGridSize(rowGap ?? gap),
        '--a-grid-column-gap': formatGridSize(columnGap ?? gap),
        '--a-grid-align': align,
        '--a-grid-justify': gridJustifyMap[justify] ?? justify,
        '--a-grid-min-col-width': formatGridSize(minColWidth),
        ...rest.style,
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
});

export const GridCol = forwardRef<HTMLDivElement, AnyUIReactProps>(function GridCol(
  { children, className, span = 24, xs, sm, md, lg, xl, ...rest },
  ref,
) {
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-grid-col', className)}
      style={{
        '--a-grid-col-span': formatGridSpan(span),
        '--a-grid-col-xs': formatGridSpan(xs),
        '--a-grid-col-sm': formatGridSpan(sm),
        '--a-grid-col-md': formatGridSpan(md),
        '--a-grid-col-lg': formatGridSpan(lg),
        '--a-grid-col-xl': formatGridSpan(xl),
        ...rest.style,
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
});

const normalizeMenu = (menu?: AListMenuConfig): AListMenuDisplayItem[] => {
  const toItem = (item: AListMenuItemConfig): AListMenuDisplayItem =>
    typeof item === 'string' ? { type: 'item', label: item, value: item } : { type: 'item', ...item, value: item.value ?? item.label };
  if (!menu) return [];
  if (Array.isArray(menu)) return menu.map(toItem);
  return Object.entries(menu).flatMap(([label, list]) => [
    ...(label ? [{ type: 'split' as const, label }] : []),
    ...list.map(toItem),
  ]);
};

type ListMenuItemProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'value'> & {
  text?: string;
  value?: string | number;
  selected?: string | number;
};

export const ListMenuItem = forwardRef<HTMLButtonElement, ListMenuItemProps>(function ListMenuItem(
  { className, text, value, selected, children, ...attrs },
  ref,
) {
  const current = selected != null && selected === value;
  return (
    <button
      {...attrs}
      ref={ref}
      type="button"
      aria-current={current || undefined}
      className={cx('a-list-menu__item', current && 'a-list-menu__item--selected', className)}
    >
      {children ?? text}
    </button>
  );
});

export const ListMenu = forwardRef<HTMLDivElement, AnyUIReactProps>(function ListMenu({ className, menu, modelValue, onUpdateModelValue, selectedVariant = 'soft', onChange, ...rest }, ref) {
  const [selected, setSelected] = useState(modelValue);
  useEffect(() => setSelected(modelValue), [modelValue]);
  const update = (value?: string | number) => {
    setSelected(value);
    onUpdateModelValue?.(value);
    onChange?.(value);
  };
  return (
    <div {...pickDataAttrs(rest)} ref={ref} className={cx('a-list-menu', `a-list-menu--selected-${selectedVariant}`, className)}>
      {normalizeMenu(menu).map((item, index) =>
        item.type === 'split' && item.label ? (
          <div key={`split-${index}`} className="a-list-menu__split">
            <span>{item.label}</span>
          </div>
        ) : (
          <ListMenuItem
            key={item.value ?? item.label}
            className={item.className}
            selected={selected}
            value={item.value}
            text={item.label}
            onClick={() => update(item.value)}
          />
        ),
      )}
    </div>
  );
});

export const ListView = forwardRef<HTMLDivElement, AnyUIReactProps>(function ListView({ children, className, fit = true, type, itemHeight, ...rest }, ref) {
  return (
    <ListViewContext.Provider value={{ type, itemHeight }}>
      <div {...pickDataAttrs(rest)} ref={ref} className={cx('a-list-view', fit && 'a-list-view--fit', className)}>
        {children}
      </div>
    </ListViewContext.Provider>
  );
});

export const ListViewItem = forwardRef<HTMLDivElement, AnyUIReactProps>(function ListViewItem({ children, className, selected = false, label = '', type, itemHeight, onClick, ...rest }, ref) {
  const listView = useContext(ListViewContext);
  const itemStyleType = type || listView.type || 'borderless';
  const height = itemHeight ?? listView.itemHeight;
  const hasLabel = !!label;
  const labelId = 'a-list-row-' + useId();
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-list-view-item', itemStyleType && `a-list-view-item--${itemStyleType}`, hasLabel && 'a-list-view-item--has-label', selected && 'a-list-view-item--selected', className)}
      style={{ height: formatStyleSize(height), ...rest.style }}
    >
      {onClick ? <button type="button" className="a-list-view-item__action" aria-labelledby={labelId} onClick={onClick} /> : null}
      {hasLabel ? <span id={labelId} className="a-list-view-item__label">{label}</span> : null}
      {hasLabel || onClick ? <div id={hasLabel ? undefined : labelId} className="a-list-view-item__content">{children}</div> : children}
    </div>
  );
});

export const VirtualList = forwardRef<any, AnyUIReactProps>(function VirtualList(
  {
    children,
    className,
    items = [] as RawVirtualListItem<unknown>[],
    buffer = 1200,
    estimatedItemHeight,
    ignoreInvisibleItems = false,
    ...rest
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const itemNodesRef = useRef<Map<string, HTMLElement>>(new Map());
  const [containerHeight, setContainerHeight] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [heightMap, setHeightMap] = useState<Record<string, number>>({});
  useLayoutEffect(() => {
    setHeightMap((previous) => {
      const measured = Object.keys(previous);
      if (!measured.length) return previous;
      const ids = new Set(items.map((item: { id: string }) => String(item.id)));
      if (measured.every((id) => ids.has(id))) return previous;
      const kept: Record<string, number> = Object.create(null);
      for (const id of measured) if (ids.has(id)) kept[id] = previous[id];
      return kept;
    });
  }, [items]);
  const fallbackHeight = useMemo(() => {
    if (Number.isFinite(estimatedItemHeight) && estimatedItemHeight > 0) return estimatedItemHeight;
    let min = Infinity;
    for (const height of Object.values(heightMap)) if (height > 0 && height < min) min = height;
    return Number.isFinite(min) ? min : 64;
  }, [estimatedItemHeight, heightMap]);
  const itemHeights = useMemo<number[]>(
    () =>
      items.map((item: any) => {
        if (Object.hasOwn(heightMap, item.id) && heightMap[item.id] > 0) return heightMap[item.id];
        if (typeof item.height === 'number' && Number.isFinite(item.height) && item.height >= 0) return item.height;
        return fallbackHeight;
      }),
    [items, heightMap, fallbackHeight],
  );
  const prefixHeights = useMemo(() => {
    const prefix = [0];
    itemHeights.forEach((height) => prefix.push(prefix[prefix.length - 1] + height));
    return prefix;
  }, [itemHeights]);
  const totalHeight = prefixHeights[prefixHeights.length - 1] ?? 0;
  const visibleRange = useMemo(
    () => virtualRange(prefixHeights, scrollTop, containerHeight, buffer),
    [prefixHeights, scrollTop, containerHeight, buffer],
  );
  const displayItems = useMemo(
    () =>
      items.slice(visibleRange.start, visibleRange.end).map((item: any, index: number) => {
        const listIndex = visibleRange.start + index;
        return {
          ...item,
          __listIndex: listIndex,
          __itemHeight: itemHeights[listIndex],
          __itemScrollTop: prefixHeights[listIndex],
        };
      }),
    [items, visibleRange, itemHeights, prefixHeights],
  );
  const firstItemTop = prefixHeights[visibleRange.start] ?? 0;
  const setItemRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const id = node.dataset.id!;
    itemNodesRef.current.set(id, node);
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserverRef.current?.observe(node);
    } else {
      const height = node.getBoundingClientRect().height;
      if (height > 0) setHeightMap((previous) => ({ ...previous, [id]: height }));
    }
    return () => {
      resizeObserverRef.current?.unobserve(node);
      itemNodesRef.current.delete(id);
    };
  }, []);
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    setContainerHeight(container.clientHeight);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setContainerHeight(entry.contentRect.height);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver((entries) => {
      setHeightMap((currentMap) => {
        let next = currentMap;
        entries.forEach((entry) => {
          const target = entry.target as HTMLElement;
          const id = target.dataset.id;
          if (!id || itemNodesRef.current.get(id) !== target) return;
          if (ignoreInvisibleItems && getComputedStyle(target).display === 'none') return;
          const height = entry.contentRect.height;
          if (!isFinite(height) || height <= 0 || currentMap[id] === height) return;
          if (next === currentMap) next = Object.assign(Object.create(null), currentMap);
          next[id] = height;
        });
        return next;
      });
    });
    resizeObserverRef.current = observer;
    itemNodesRef.current.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      resizeObserverRef.current = null;
    };
  }, [ignoreInvisibleItems]);
  useImperativeHandle(ref, () => ({
    refresh: () => {
      const measured: Record<string, number> = Object.create(null);
      itemNodesRef.current.forEach((node, id) => {
        const height = node.getBoundingClientRect().height;
        if (height > 0) measured[id] = height;
      });
      setHeightMap(measured);
    },
    refreshDisplay: () => setScrollTop(containerRef.current?.scrollTop ?? 0),
    scrollTo: (top: number) => {
      if (containerRef.current) containerRef.current.scrollTop = top;
    },
    scrollToItem: (idOrFunc: string | ((item: VirtualListDataItem<unknown>) => boolean)) => {
      const targetIndex =
        typeof idOrFunc === 'function'
          ? items.findIndex((item: any, listIndex: number) =>
              idOrFunc({
                ...item,
                __listIndex: listIndex,
                __itemHeight: itemHeights[listIndex],
                __itemScrollTop: prefixHeights[listIndex],
              } as VirtualListDataItem<unknown>),
            )
          : items.findIndex((item: any) => item.id === idOrFunc);
      if (targetIndex < 0) return;
      if (containerRef.current) containerRef.current.scrollTop = prefixHeights[targetIndex] ?? 0;
    },
    scrollToBottom: () => {
      if (containerRef.current) containerRef.current.scrollTop = containerRef.current.scrollHeight;
    },
    getContainer: () => containerRef.current ?? undefined,
  }), [items, itemHeights, prefixHeights]);
  return (
    <div {...pickDataAttrs(rest)} ref={containerRef} role="group" tabIndex={rest.tabIndex ?? 0} aria-label={rest['aria-label'] || 'Virtual list'} className={cx('a-virtual-list', className)} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
      <div className="a-virtual-list__inner a-scroll-shadows" style={{ height: totalHeight }}>
        <div className="a-virtual-list__filler" style={{ transform: `translateY(${firstItemTop}px)` }}>
          {displayItems.map((item: any) => (
            <div ref={setItemRef} key={item.id} className="a-virtual-list__item" data-index={item.__listIndex} data-id={item.id}>
              {typeof children === 'function' ? children({ item, index: item.__listIndex }) : children}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export const VirtualListItem = forwardRef<HTMLDivElement, AnyUIReactProps>(function VirtualListItem(
  { children, className, item, ...rest },
  ref,
) {
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-virtual-list__item', className)}
      data-index={item?.__listIndex}
      data-id={item?.id}
    >
      {children}
    </div>
  );
});

export const Masonry = forwardRef<HTMLDivElement, AnyUIReactProps>(function Masonry(
  { children, className, items = [], itemHeightGetter, colWidth = 240, col = 0, gap = 16, fit = false, ...rest },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useImperativeHandle(ref, () => containerRef.current as HTMLDivElement);
  const [containerWidth, setContainerWidth] = useState(0);
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    // in fit mode the container width is pinned to the computed fit width,
    // so measure the parent element to keep the column count responsive
    const target = fit && !col ? container.parentElement ?? container : container;
    const measure = () => setContainerWidth(target.offsetWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(target);
    return () => observer.disconnect();
  }, [fit, col]);
  const columns = Math.max(1, col || Math.floor((containerWidth + gap) / (colWidth + gap)));
  const layout = useMemo(() => {
    const columnHeights = new Array(columns).fill(0) as number[];
    const positions = items.map((item: any) => {
      const rawHeight = typeof itemHeightGetter === 'function' ? itemHeightGetter(item) : Number(item?.height);
      const height = Number.isFinite(rawHeight) && rawHeight > 0 ? rawHeight : colWidth;
      let targetCol = 0;
      for (let i = 1; i < columns; i += 1) {
        if (columnHeights[i] < columnHeights[targetCol]) targetCol = i;
      }
      const position = { left: targetCol * (colWidth + gap), top: columnHeights[targetCol], height };
      columnHeights[targetCol] += height + gap;
      return position;
    });
    const maxHeight = positions.length ? Math.max(0, ...columnHeights.map((h) => h - gap)) : 0;
    return { positions, maxHeight };
  }, [items, columns, colWidth, gap, itemHeightGetter]);
  const fitWidth = columns * colWidth + (columns - 1) * gap;
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={containerRef}
      className={cx('a-masonry', className)}
      style={{ position: 'relative', width: fit ? fitWidth : undefined, height: layout.maxHeight, ...rest.style }}
    >
      {items.map((item: any, index: number) => (
        <div
          key={item.id ?? index}
          className="a-masonry__item"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: colWidth,
            height: layout.positions[index].height,
            transform: `translateX(${layout.positions[index].left}px) translateY(${layout.positions[index].top}px)`,
          }}
        >
          {typeof children === 'function' ? children(item, index) : children}
        </div>
      ))}
    </div>
  );
});

export const Chat = forwardRef<HTMLDivElement, AnyUIReactProps>(function Chat(
  { className, messages = [] as AChatMessage[], ...rest },
  ref,
) {
  const list = useRef<{ getContainer(): HTMLElement | undefined }>(null);
  const transcript = useRef<ReturnType<typeof followChat> | undefined>(undefined);
  const items = useMemo(() => messages.map((message: AChatMessage, index: number) => ({
    id: String(message.id ?? index), message,
  })), [messages]);
  useLayoutEffect(() => {
    const viewport = list.current?.getContainer();
    if (!viewport) return;
    transcript.current = followChat(viewport);
    return () => transcript.current?.destroy();
  }, []);
  useLayoutEffect(() => transcript.current?.latest(), [messages.length, messages.at(-1)?.id]);
  return (
    <div {...pickDataAttrs(rest)} ref={ref} style={rest.style} className={cx('a-chat', className)}>
      <VirtualList ref={list} items={items} aria-label={rest['aria-label'] || 'Chat messages'} estimatedItemHeight={88}>
        {({ item: { message } }: { item: { message: AChatMessage } }) => (
          <div className={cx('a-chat__message', message.role === 'self' ? 'a-chat__message--self' : 'a-chat__message--target')}>
            <div className="a-chat__content"><pre>{message.content}</pre></div>
          </div>
        )}
      </VirtualList>
    </div>
  );
});

export const Pagination = forwardRef<HTMLDivElement, AnyUIReactProps>(function Pagination(
  { className, pagination = { current: 1, pageSize: 10, total: 0 }, onUpdatePagination, onChange,
    shape = 'rounded', siblingCount, boundaryCount, prevIcon = 'uil:angle-left', nextIcon = 'uil:angle-right', ...rest }, ref,
) {
  const count = pageCount(pagination.total, pagination.pageSize);
  const current = currentPage(count, pagination.current);
  const pages = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    revealCurrent(pages.current);
  }, [current, count, siblingCount, boundaryCount]);
  useLayoutEffect(() => {
    if (!pages.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => revealCurrent(pages.current));
    observer.observe(pages.current);
    return () => observer.disconnect();
  }, []);
  const update = (page: number) => {
    const next = { ...pagination, current: page };
    onUpdatePagination?.(next);
    onChange?.(next);
  };
  return (
    <div {...pickDataAttrs(rest)} ref={ref} className={cx('a-pagination', `a-pagination--shape-${shape}`, className)}>
      <button type="button" aria-label="Previous page" className="a-pagination__guide a-pagination__prev" disabled={current <= 1} onClick={() => update(current - 1)}>
        <Icon icon={prevIcon} />
      </button>
      <div ref={pages} className="a-pagination__pages">
        {paginationPages(count, current, siblingCount, boundaryCount).map((page) => typeof page === 'number' ? (
          <button type="button" key={page} className={cx('a-pagination__page', page === current && 'a-pagination__page--selected')} aria-current={page === current ? 'page' : undefined} onClick={() => update(page)}>
            <span>{page}</span>
          </button>
        ) : <span key={page} aria-hidden="true" className="a-pagination__page a-pagination__page--disabled">…</span>)}
      </div>
      <button type="button" aria-label="Next page" className="a-pagination__guide a-pagination__next" disabled={current >= count} onClick={() => update(current + 1)}>
        <Icon icon={nextIcon} />
      </button>
    </div>
  );
});

export const Popper = forwardRef<any, AnyUIReactProps>(function Popper(
  {
    children, className, popup, popupClass, kind, triggerType = 'hover', appendToBody = true,
    zIndex = 3000, placement = 'bottom', offset = 18, openDelay = 0, hideDelay = 100,
    closeWhenClickOutside = true, disabled = false, group = '', visible = false,
    onPopupStatusChanged, ...rest
  },
  ref,
) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const popupId = 'a-popper-' + useId();
  const [open, setOpen] = useState(false);
  const options = { triggerType, group, kind, disabled, openDelay, hideDelay, closeWhenClickOutside, onPopupStatusChanged };
  const latest = useRef(options);
  useLayoutEffect(() => { latest.current = options; });
  const [controller] = useState(() => createPopperController(
    () => latest.current,
    (next) => {
      setOpen(next);
      latest.current.onPopupStatusChanged?.(next);
    },
  ));
  useLayoutEffect(() => controller.bind(triggerRef.current!, popupId), [controller, popupId]);
  useLayoutEffect(() => {
    if (triggerType === 'manual' && visible && !disabled) controller.show();
    else controller.hide();
    controller.describeTrigger();
  }, [controller, triggerType, disabled, kind, visible]);
  useLayoutEffect(() => {
    if (!open || !popupRef.current) return;
    return controller.position(popupRef.current, placement, offset, appendToBody);
  }, [controller, open, appendToBody, placement, offset]);
  useImperativeHandle(ref, () => ({
    show: controller.show,
    hide: controller.hide,
    getTriggerEl: () => triggerRef.current ?? undefined,
    getPopupEl: () => popupRef.current ?? undefined,
  }), [controller]);

  const panel = open ? (
    <div ref={popupRef} id={popupId} role={kind} className={cx('a-popper__popup', popupClass)} style={{ zIndex }}>
      {popup}
    </div>
  ) : null;
  return (
    <>
      <span {...pickDataAttrs(rest)} ref={triggerRef} className={cx('a-popper__trigger', className)} style={rest.style}>
        {children}
      </span>
      {appendToBody && typeof document !== 'undefined' ? createPortal(panel, document.body) : panel}
    </>
  );
});

const getPopupMenuKey = (item: PopMenuItem | string) => (typeof item === 'string' ? item : item.key ?? item.name);
const getPopupMenuName = (item: PopMenuItem | string) => (typeof item === 'string' ? item : item.name);

export const PopupMenu = forwardRef<HTMLDivElement, AnyUIReactProps>(function PopupMenu(
  { children, className, items = [] as Array<PopMenuItem | string>, width = 180, menuClass, hideAfterClick = false, triggerType = 'hover', onCommand, ...rest },
  ref,
) {
  const popperRef = useRef<any>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const setMenuRef = (node: HTMLDivElement | null) => {
    menuRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as any).current = node;
  };
  const command = (item: PopMenuItem | string) => {
    if (hideAfterClick) popperRef.current?.hide();
    onCommand?.(getPopupMenuKey(item), {
      triggerEl: popperRef.current?.getTriggerEl?.(),
      popupEl: popperRef.current?.getPopupEl?.(),
    });
  };
  return (
    <Popper
      ref={popperRef}
      kind="menu"
      className={className}
      triggerType={triggerType}
      popup={
        <div ref={setMenuRef} className={cx('a-popup-menu', menuClass)} style={{ width: formatStyleSize(width) }}>
          {items.map((item: PopMenuItem | string) => (
            <div key={getPopupMenuKey(item)} className="a-popup-menu__item" role="menuitem" tabIndex={-1} onClick={() => command(item)}>
              <span>{getPopupMenuName(item)}</span>
            </div>
          ))}
        </div>
      }
      {...rest}
    >
      {children}
    </Popper>
  );
});

export const DropdownMenu = forwardRef<HTMLDivElement, AnyUIReactProps>(function DropdownMenu(
  {
    children,
    className,
    items = [] as DropdownMenuItem[],
    triggerType = 'click',
    placement = 'bottom-start',
    disabled = false,
    hideAfterClick = true,
    width,
    offset = 12,
    menuClass,
    renderItem,
    onCommand,
    onVisibleChange,
    ...rest
  },
  ref,
) {
  const popperRef = useRef<any>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const setMenuRef = (node: HTMLDivElement | null) => {
    menuRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as any).current = node;
  };
  const command = (item: DropdownMenuItem) => {
    if (item.disabled) return;
    if (hideAfterClick) popperRef.current?.hide();
    onCommand?.(item.command, item);
  };
  return (
    <Popper
      ref={popperRef}
      kind="menu"
      className={className}
      triggerType={triggerType}
      disabled={disabled}
      placement={placement}
      offset={offset}
      onPopupStatusChanged={(visible: boolean) => onVisibleChange?.(visible)}
      popup={
        <div
          ref={setMenuRef}
          className={cx('a-dropdown-menu', menuClass)}
          style={width !== undefined ? { minWidth: formatStyleSize(width) } : undefined}
        >
          {items.map((item: DropdownMenuItem, index: number) => (
            <div
              key={item.command}
              className={cx('a-dropdown-menu__item-wrapper', item.divided && index > 0 && 'a-dropdown-menu__item-wrapper--divided')}
            >
              <div
                className={cx(
                  'a-dropdown-menu__item',
                  item.danger && !item.disabled && 'a-dropdown-menu__item--danger',
                  item.disabled && 'a-dropdown-menu__item--disabled',
                )}
                role="menuitem"
                tabIndex={-1}
                aria-disabled={item.disabled || undefined}
                onClick={() => command(item)}
              >
                {renderItem ? (
                  renderItem(item)
                ) : (
                  <>
                    {item.icon ? <Icon className="a-dropdown-menu__icon" icon={item.icon} /> : null}
                    <span className="a-dropdown-menu__label">{item.label}</span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      }
      {...rest}
    >
      {children}
    </Popper>
  );
});

export const Tooltip = forwardRef<any, AnyUIReactProps>(function Tooltip(
  {
    children,
    className,
    content,
    placement = 'top',
    triggerType = 'hover',
    offset = 8,
    disabled = false,
    maxWidth = 260,
    openDelay = 0,
    hideDelay = 100,
    appendToBody = true,
    zIndex = 3000,
    popupClass,
    onVisibleChange,
    ...rest
  },
  ref,
) {
  const popperRef = useRef<any>(null);
  useImperativeHandle(ref, () => ({ show: () => popperRef.current?.show?.(), hide: () => popperRef.current?.hide?.() }), []);
  return (
    <Popper
      ref={popperRef}
      className={className}
      kind="tooltip"
      triggerType={triggerType}
      disabled={disabled}
      openDelay={openDelay}
      placement={placement}
      offset={offset}
      hideDelay={hideDelay}
      appendToBody={appendToBody}
      zIndex={zIndex}
      popupClass={popupClass}
      onPopupStatusChanged={(visible: boolean) => onVisibleChange?.(visible)}
      popup={
        <div className="a-tooltip" style={{ maxWidth: `min(${formatStyleSize(maxWidth)}, calc(100vw - 16px))` }}>
          {content}
        </div>
      }
      {...rest}
    >
      {children}
    </Popper>
  );
});

export const Item = forwardRef<HTMLElement, AnyUIReactProps>(function Item(
  {
    children,
    className,
    title,
    description,
    clickable = false,
    href,
    size = 'default',
    disabled = false,
    variant = 'default',
    media,
    actions,
    onClick,
    ...rest
  },
  ref,
) {
  const interactive = (clickable || Boolean(href)) && !disabled;
  const Tag: any = href && !disabled ? 'a' : 'div';
  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      className={cx(
        'a-item',
        size === 'small' && 'a-item--small',
        variant === 'outline' && 'a-item--outline',
        interactive && 'a-item--clickable',
        disabled && 'a-item--disabled',
        className,
      )}
      style={rest.style}
      aria-disabled={disabled || undefined}
    >
      <Tag
        {...pickDataAttrs(rest)}
        className="a-item__main"
        href={Tag === 'a' ? href : undefined}
        tabIndex={interactive && !href ? 0 : undefined}
        role={interactive && Tag !== 'a' ? 'button' : undefined}
        onClick={(event: React.MouseEvent) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        onKeyDown={(event: React.KeyboardEvent) => {
          if (!interactive || Tag === 'a' || event.target !== event.currentTarget || event.repeat) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            (event.currentTarget as HTMLElement).click();
          }
        }}
      >
        {media ? <div className="a-item__media">{media}</div> : null}
        <div className="a-item__content">
          {renderContent(
            children,
            <>
              {title ? <div className="a-item__title">{title}</div> : null}
              {description ? <div className="a-item__description">{description}</div> : null}
            </>,
          )}
        </div>
      </Tag>
      {actions ? <div className="a-item__actions" inert={disabled}>{actions}</div> : null}
    </div>
  );
});

export const Kbd = forwardRef<HTMLElement, AnyUIReactProps>(function Kbd(
  { children, className, size = 'default', ...rest },
  ref,
) {
  return (
    <kbd {...pickDataAttrs(rest)} ref={ref} className={cx('a-kbd', size === 'small' && 'a-kbd--small', className)} style={rest.style}>
      {children}
    </kbd>
  );
});

export const QrCode = forwardRef<HTMLDivElement, AnyUIReactProps>(function QrCode(
  {
    className,
    value = '',
    size = 160,
    margin = 2,
    errorCorrectionLevel = 'M' as QrCodeErrorCorrectionLevel,
    dark = '#202426',
    light = '#ffffff',
    bordered = true,
    placeholder = 'No QR code',
    ariaLabel = '',
    onError,
    ...rest
  },
  ref,
) {
  const [svg, setSvg] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const requestRef = useRef(0);
  const numericSize =
    typeof size === 'number' ? size : typeof size === 'string' && /^\d+$/.test(size) ? Number(size) : undefined;
  const resolvedAriaLabel = ariaLabel || (value ? 'QR code for ' + value : placeholder);

  useEffect(() => {
    const current = ++requestRef.current;
    setSvg('');
    setErrorMessage('');

    if (!value) {
      return undefined;
    }

    let cancelled = false;

    import('qrcode')
      .then((qrcodeModule) =>
        resolveQrCodeModule(qrcodeModule).toString(value, {
          type: 'svg',
          width: numericSize,
          margin,
          errorCorrectionLevel,
          color: {
            dark: normalizeQrCodeColor(dark),
            light: normalizeQrCodeColor(light),
          },
        }),
      )
      .then((nextSvg) => {
        if (!cancelled && current === requestRef.current) {
          setSvg(nextSvg);
        }
      })
      .catch((error) => {
        if (cancelled || current !== requestRef.current) {
          return;
        }
        setErrorMessage(error instanceof Error ? error.message : 'Failed to render QR code');
        onError?.(error);
      });

    return () => {
      cancelled = true;
    };
  }, [value, numericSize, margin, errorCorrectionLevel, dark, light, onError]);

  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx(
        'a-qr-code',
        bordered && 'a-qr-code--bordered',
        !value && 'a-qr-code--empty',
        errorMessage && 'a-qr-code--error',
        className,
      )}
      style={{ width: formatStyleSize(size), height: formatStyleSize(size), ...rest.style }}
      role="img"
      aria-label={resolvedAriaLabel}
    >
      {svg && value && !errorMessage ? (
        <div className="a-qr-code__svg" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <span className="a-qr-code__placeholder">{errorMessage || placeholder}</span>
      )}
    </div>
  );
});

export const Upload = forwardRef<HTMLDivElement, AnyUIReactProps>(function Upload({ children, className, status = 'default', clickable = true, disabled = false, onUpload, ...rest }, ref) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    if (disabled) setDragging(false);
  }, [disabled]);
  const content = status === 'uploading' ? rest.uploading
    : status === 'error' ? rest.error
    : status === 'success' ? rest.success : children;
  const emitUpload = (files?: FileList | null) => {
    const file = files?.[0];
    if (file && !disabled) onUpload?.(file);
  };
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-upload', clickable && 'a-upload--clickable', disabled && 'a-upload--disabled', className)}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable && !disabled ? 0 : undefined}
      aria-disabled={clickable && disabled ? true : undefined}
      onClick={() => clickable && !disabled && inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || !clickable || disabled) return;
        activateOnKey(event.nativeEvent, () => inputRef.current?.click());
      }}
      onDragEnter={(event) => {
        if (!disabled) setDragging(true);
        event.preventDefault();
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setDragging(false);
        emitUpload(event.dataTransfer?.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        disabled={disabled || !clickable}
        multiple={rest.multiple}
        accept={rest.accept}
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          input.value = '';
          if (file && clickable && !disabled) onUpload?.(file);
        }}
      />
      {(dragging && !disabled ? rest.dragging : null) ?? content ?? children}
    </div>
  );
});

export const Message = forwardRef<HTMLDivElement, AnyUIReactProps>(function Message({ className, type = 'default', content, children, round = false, showIcon = true, icon, ...rest }, ref) {
  const iconName = icon || defaultMessageIcon[type] || '';
  const displayIcon = showIcon && !!iconName;
  return (
    <div {...pickDataAttrs(rest)} ref={ref} role={type === 'error' || type === 'warning' ? 'alert' : 'status'} className={cx('a-message', `a-message--${type}`, displayIcon && 'a-message--has-icon', round && 'a-message--round', className)}>
      {displayIcon ? (
        <div className="a-message__icon">
          <Icon icon={iconName} />
        </div>
      ) : null}
      <span className="a-message__text">{renderContent(children, content)}</span>
    </div>
  );
});

// popup messages live in a single fixed top-center container, like Vue's AMessageContainer
type MessageQueueItem = MessageOptions & { key: string };

interface MessageContainerApi {
  addMessage: (options: MessageOptions) => void;
}

const MessageContainer = ({
  onReady,
  onCleared,
}: {
  onReady?: (api: MessageContainerApi) => void;
  onCleared?: () => void;
}) => {
  const [messageQueue, setMessageQueue] = useState<MessageQueueItem[]>([]);
  const hadMessagesRef = useRef(false);
  const addMessage = (options: MessageOptions) => {
    const key = String(Date.now()) + String(Math.random());
    setMessageQueue((current) => [{ ...options, key }, ...current]);
    const duration = options.duration ?? 5000;
    if (duration > 0) {
      window.setTimeout(() => {
        setMessageQueue((current) => current.filter((item) => item.key !== key));
      }, duration);
    }
  };
  useEffect(() => {
    onReady?.({ addMessage });
  }, []);
  useEffect(() => {
    if (messageQueue.length) {
      hadMessagesRef.current = true;
      return;
    }
    if (hadMessagesRef.current) {
      hadMessagesRef.current = false;
      onCleared?.();
    }
  }, [messageQueue.length]);
  return (
    <Fragment>
      {messageQueue.map((item) => (
        <Message key={item.key} type={item.type} content={item.content} icon={item.icon} showIcon={item.showIcon} round={item.round} />
      ))}
    </Fragment>
  );
};

interface MessageContainerRecord {
  node: HTMLDivElement;
  root: ReturnType<typeof createRoot>;
  api?: MessageContainerApi;
  pending: MessageOptions[];
}

let messageContainer: MessageContainerRecord | null = null;

const mountDomMessage = (options: MessageOptions | string) => {
  const normalized: MessageOptions =
    typeof options === 'string' ? { type: 'default', content: options } : options;
  if (typeof document === 'undefined') return;
  if (!messageContainer) {
    const node = document.createElement('div');
    node.className = 'a-message-container';
    node.style.zIndex = String(normalized.zIndex ?? 2000);
    document.body.appendChild(node);
    const root = createRoot(node);
    messageContainer = { node, root, pending: [] };
    root.render(
      <MessageContainer
        onReady={(api) => {
          if (!messageContainer) return;
          messageContainer.api = api;
          messageContainer.pending.splice(0).forEach((item) => api.addMessage(item));
        }}
        onCleared={() => {
          const current = messageContainer;
          if (!current) return;
          messageContainer = null;
          window.setTimeout(() => {
            current.root.unmount();
            current.node.remove();
          }, 0);
        }}
      />,
    );
  }
  if (messageContainer.api) {
    messageContainer.api.addMessage(normalized);
  } else {
    messageContainer.pending.push(normalized);
  }
};

export const message = Object.assign(mountDomMessage, {
  success: (options: Omit<MessageOptions, 'type'> | string) => mountDomMessage(typeof options === 'string' ? { type: 'success', content: options } : { ...options, type: 'success' }),
  error: (options: Omit<MessageOptions, 'type'> | string) => mountDomMessage(typeof options === 'string' ? { type: 'error', content: options } : { ...options, type: 'error' }),
  warning: (options: Omit<MessageOptions, 'type'> | string) => mountDomMessage(typeof options === 'string' ? { type: 'warning', content: options } : { ...options, type: 'warning' }),
  info: (options: Omit<MessageOptions, 'type'> | string) => mountDomMessage(typeof options === 'string' ? { type: 'info', content: options } : { ...options, type: 'info' }),
});

// replicates Vue's <transition> class flow using the same stylesheet classes.
// returns [rendered, transitionClass]; rendered stays true during the leave phase.
const useVueTransition = (name: string, active: boolean, leaveDuration = 320): [boolean, string] => {
  const [rendered, setRendered] = useState(active);
  const [transitionClass, setTransitionClass] = useState('');
  const firstRef = useRef(true);
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return undefined;
    }
    if (active) setRendered(true);
    return runTransition(name, active, leaveDuration, setTransitionClass, () => {
      if (!active) setRendered(false);
    });
  }, [active]);
  return [rendered, transitionClass];
};

// A low-level centered overlay primitive, used by Dialog and friends.
export const Popup = forwardRef<HTMLDivElement, AnyUIReactProps>(function Popup(
  {
    children,
    className,
    modelValue = false,
    appendToBody = true,
    maskClosable = true,
    showMask = true,
    width,
    zIndex = 1000,
    onUpdateModelValue,
    onOpen,
    onClose,
    ...rest
  },
  ref,
) {
  const [rendered, transitionClass] = useVueTransition('a-popup', modelValue, 240);
  const firstRef = useRef(true);
  const selfClosedRef = useRef(false);
  const doClose = () => {
    if (!modelValue) return;
    selfClosedRef.current = true;
    onUpdateModelValue?.(false);
    onClose?.();
  };
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return;
    }
    if (modelValue) {
      onOpen?.();
    } else if (selfClosedRef.current) {
      selfClosedRef.current = false;
    } else {
      onClose?.();
    }
  }, [modelValue]);
  const wrapper = useOverlay(ref, rendered, modelValue, appendToBody, {
    modal: showMask, order: zIndex, lock: showMask, close: () => { if (maskClosable) doClose(); },
  });
  const node = rendered ? (
    <div
      {...pickDataAttrs(rest)}
      ref={wrapper}
      tabIndex={-1}
      inert={!modelValue}
      className={cx('a-popup', transitionClass, className)}
      style={{ zIndex, ...rest.style }}
      role="dialog"
      aria-modal={showMask || undefined}
      aria-label={rest['aria-label'] || (rest['aria-labelledby'] ? undefined : 'Popup')}
    >
      {showMask ? <div className="a-popup__mask" onClick={() => maskClosable && doClose()} /> : null}
      <div
        className="a-popup__panel"
        style={width !== undefined ? { width: formatStyleSize(width) } : undefined}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  ) : null;
  return appendToBody && typeof document !== 'undefined' ? createPortal(node, document.body) : node;
});

// A standard dialog built on top of Popup.
export const Dialog = forwardRef<HTMLDivElement, AnyUIReactProps>(function Dialog(
  {
    children,
    className,
    modelValue = false,
    title = '',
    width = 420,
    showClose = true,
    maskClosable = true,
    appendToBody = true,
    zIndex = 1000,
    header,
    footer,
    onUpdateModelValue,
    onConfirm,
    onCancel,
    onOpen,
    onClose,
    ...rest
  },
  ref,
) {
  const titleId = 'a-dialog-title-' + useId();
  const close = () => onUpdateModelValue?.(false);
  return (
    <Popup
      ref={ref}
      aria-labelledby={rest['aria-labelledby'] ?? titleId}
      modelValue={modelValue}
      width={width}
      maskClosable={maskClosable}
      appendToBody={appendToBody}
      zIndex={zIndex}
      onUpdateModelValue={onUpdateModelValue}
      onOpen={onOpen}
      onClose={onClose}
    >
      <div {...pickDataAttrs(rest)} className={cx('a-dialog', className)}>
        <div className="a-dialog__header">
          <div id={titleId} className="a-dialog__header-main">
            {renderContent(header, <span className="a-dialog__title">{title}</span>)}
          </div>
          {showClose ? (
            <button type="button" className="a-dialog__close" aria-label="Close" onClick={close}>
              <Icon icon="ic:round-close" />
            </button>
          ) : null}
        </div>
        <div className="a-dialog__body">{children}</div>
        <div className="a-dialog__footer">
          {renderContent(
            footer,
            <Fragment>
              <Button
                size="small"
                onClick={() => {
                  onCancel?.();
                  close();
                }}
              >
                Cancel
              </Button>
              <Button
                size="small"
                type="primary"
                onClick={() => {
                  onConfirm?.();
                  close();
                }}
              >
                OK
              </Button>
            </Fragment>,
          )}
        </div>
      </div>
    </Popup>
  );
});

// A thin confirmation wrapper over Dialog.
export const ConfirmModal = forwardRef<HTMLDivElement, AnyUIReactProps>(function ConfirmModal(
  {
    children,
    className,
    modelValue = false,
    title = '',
    content = '',
    confirmText = 'OK',
    cancelText = 'Cancel',
    type = 'primary',
    loading = false,
    closeOnConfirm = true,
    width = 420,
    maskClosable = true,
    appendToBody = true,
    zIndex = 1000,
    onUpdateModelValue,
    onConfirm,
    onCancel,
    onClose,
    ...rest
  },
  ref,
) {
  const close = () => onUpdateModelValue?.(false);
  return (
    <Dialog
      {...pickDataAttrs(rest)}
      ref={ref}
      modelValue={modelValue}
      title={title}
      width={width}
      maskClosable={maskClosable}
      appendToBody={appendToBody}
      zIndex={zIndex}
      onUpdateModelValue={onUpdateModelValue}
      onClose={onClose}
      footer={
        <Fragment>
          <Button
            size="small"
            onClick={() => {
              onCancel?.();
              close();
            }}
          >
            {cancelText}
          </Button>
          <Button
            size="small"
            type={type === 'danger' ? 'danger' : 'primary'}
            loading={loading}
            onClick={() => {
              if (loading) return;
              onConfirm?.();
              if (closeOnConfirm) close();
            }}
          >
            {confirmText}
          </Button>
        </Fragment>
      }
    >
      <div className={cx('a-confirm-modal__content', className)}>{renderContent(children, content)}</div>
    </Dialog>
  );
});

// wait for the popup leave transition before unmounting
const CONFIRM_MODAL_DESTROY_DELAY = 400;

export const confirmModal = (options: ConfirmModalOptions = {}): Promise<boolean> => {
  if (typeof document === 'undefined') return Promise.resolve(false);
  return new Promise<boolean>((resolve) => {
    const node = document.createElement('div');
    document.body.appendChild(node);
    const root = createRoot(node);
    let settled = false;
    const settle = (result: boolean) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    const destroy = () => {
      window.setTimeout(() => {
        root.unmount();
        node.remove();
      }, CONFIRM_MODAL_DESTROY_DELAY);
    };
    const ConfirmModalHost = () => {
      const [visible, setVisible] = useState(true);
      return (
        <ConfirmModal
          {...options}
          modelValue={visible}
          onUpdateModelValue={(value: boolean) => {
            setVisible(value);
            if (!value) {
              settle(false);
              destroy();
            }
          }}
          onConfirm={() => settle(true)}
          onCancel={() => settle(false)}
        />
      );
    };
    root.render(<ConfirmModalHost />);
  });
};

// default icons per type, reusing the message icon set
const defaultAlertIcon: Record<string, string> = {
  info: 'fluent:info-24-filled',
  success: 'ic:round-check-circle',
  warn: 'ph:warning-fill',
  danger: 'si-glyph:circle-error',
};

// A static inline banner for contextual feedback.
export const Alert = forwardRef<HTMLDivElement, AnyUIReactProps>(function Alert(
  { children, className, type = 'info', title = '', closable = false, showIcon = true, icon, onClose, ...rest },
  ref,
) {
  const [visible, setVisible] = useState(true);
  const [rendered, transitionClass] = useVueTransition('a-alert', visible, 240);
  if (!rendered) return null;
  const hasContent = children !== undefined && children !== null;
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-alert', 'a-alert--' + type, transitionClass, className)}
      style={rest.style}
      role="alert"
    >
      {showIcon ? (
        <div className="a-alert__icon">
          {renderContent(icon, <Icon icon={defaultAlertIcon[type] || defaultAlertIcon.info} />)}
        </div>
      ) : null}
      <div className="a-alert__main">
        {title ? <div className="a-alert__title">{title}</div> : null}
        {hasContent ? <div className="a-alert__content">{children}</div> : null}
      </div>
      {closable ? (
        <button
          type="button"
          className="a-alert__close"
          aria-label="Close"
          onClick={() => {
            setVisible(false);
            onClose?.();
          }}
        >
          <Icon icon="ic:round-close" />
        </button>
      ) : null}
    </div>
  );
});

const defaultToastIcon: Record<string, string> = {
  info: 'fluent:info-24-filled',
  success: 'ic:round-check-circle',
  warning: 'ph:warning-fill',
  error: 'si-glyph:circle-error',
};

// A single corner notification card, stacked by the toast container.
export const Toast = forwardRef<HTMLDivElement, AnyUIReactProps>(function Toast(
  { className, type = 'info', title = '', content = '', closable = true, onClose, ...rest },
  ref,
) {
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-toast', 'a-toast--' + type, className)}
      style={rest.style}
      role="status"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="a-toast__icon">
        <Icon icon={defaultToastIcon[type] || defaultToastIcon.info} />
      </div>
      <div className="a-toast__main">
        {title ? <div className="a-toast__title">{title}</div> : null}
        {content ? <div className="a-toast__content">{content}</div> : null}
      </div>
      {closable ? (
        <button type="button" className="a-toast__close" aria-label="Close" onClick={onClose}>
          <Icon icon="ic:round-close" />
        </button>
      ) : null}
    </div>
  );
});

type ToastQueueItem = ToastItem & { leaving?: boolean };

const TransitionToast = ({ item, onClose }: { item: ToastQueueItem; onClose: () => void }) => {
  const [stage, setStage] = useState<'enter-from' | 'enter-to' | ''>('enter-from');
  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setStage('enter-to')));
    const timer = window.setTimeout(() => setStage(''), 320);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);
  const animClass = item.leaving
    ? 'a-toast-anim-leave-active a-toast-anim-leave-to'
    : stage
      ? 'a-toast-anim-enter-active a-toast-anim-' + stage
      : '';
  return (
    <Toast
      className={animClass}
      type={item.type}
      title={item.title}
      content={item.content}
      closable={item.closable}
      onClose={onClose}
    />
  );
};

interface ToastContainerApi {
  addToast: (toast: Omit<ToastItem, 'key'>) => void;
}

const ToastContainer = ({
  onReady,
  onCleared,
}: {
  onReady?: (api: ToastContainerApi) => void;
  onCleared?: () => void;
}) => {
  const [toastQueue, setToastQueue] = useState<ToastQueueItem[]>([]);
  const hadToastsRef = useRef(false);
  const removeToast = (key: string) => {
    setToastQueue((current) => current.map((item) => (item.key === key ? { ...item, leaving: true } : item)));
    window.setTimeout(() => {
      setToastQueue((current) => current.filter((item) => item.key !== key));
    }, 240);
  };
  const addToast = (toast: Omit<ToastItem, 'key'>) => {
    const key = String(Date.now()) + String(Math.random());
    setToastQueue((current) => [{ ...toast, key }, ...current]);
    if (toast.duration > 0) {
      window.setTimeout(() => removeToast(key), toast.duration);
    }
  };
  useEffect(() => {
    onReady?.({ addToast });
  }, []);
  useEffect(() => {
    if (toastQueue.length) {
      hadToastsRef.current = true;
      return;
    }
    if (hadToastsRef.current) {
      hadToastsRef.current = false;
      onCleared?.();
    }
  }, [toastQueue.length]);
  return (
    <Fragment>
      {toastQueue.map((item) => (
        <TransitionToast key={item.key} item={item} onClose={() => removeToast(item.key)} />
      ))}
    </Fragment>
  );
};

interface ToastContainerRecord {
  node: HTMLDivElement;
  root: ReturnType<typeof createRoot>;
  api?: ToastContainerApi;
  pending: Array<Omit<ToastItem, 'key'>>;
}

const toastContainers = new Map<ToastPlacement, ToastContainerRecord>();

const popupToast = ({
  title = '',
  content = '',
  type = 'info',
  duration = 4500,
  closable = true,
  placement = 'top-right',
  zIndex = 2100,
}: ToastOptions) => {
  if (typeof document === 'undefined') return;
  let record = toastContainers.get(placement);
  if (!record) {
    const node = document.createElement('div');
    node.className = 'a-toast-container a-toast-container--' + placement;
    node.style.zIndex = String(zIndex);
    document.body.appendChild(node);
    const root = createRoot(node);
    record = { node, root, pending: [] };
    toastContainers.set(placement, record);
    root.render(
      <ToastContainer
        onReady={(api) => {
          const current = toastContainers.get(placement);
          if (!current) return;
          current.api = api;
          current.pending.splice(0).forEach((item) => api.addToast(item));
        }}
        onCleared={() => {
          const current = toastContainers.get(placement);
          if (!current) return;
          toastContainers.delete(placement);
          window.setTimeout(() => {
            current.root.unmount();
            current.node.remove();
          }, 0);
        }}
      />,
    );
  }
  const item = { title, content, type, duration, closable };
  if (record.api) {
    record.api.addToast(item);
  } else {
    record.pending.push(item);
  }
};

const toastFnFactory = (type: ToastType) => {
  return (options: string | Omit<ToastOptions, 'type'>) => {
    if (typeof options === 'string') {
      popupToast({ type, content: options });
      return;
    }
    popupToast({ type, ...options });
  };
};

export const toast = Object.assign((options: ToastOptions) => popupToast(options), {
  success: toastFnFactory('success'),
  error: toastFnFactory('error'),
  warning: toastFnFactory('warning'),
  info: toastFnFactory('info'),
});

// A loading overlay which covers its children (or the whole screen).
export const LoadingMask = forwardRef<HTMLDivElement, AnyUIReactProps>(function LoadingMask(
  { children, className, loading = false, text = '', fullscreen = false, zIndex = 2000, ...rest },
  ref,
) {
  const [rendered, transitionClass] = useVueTransition('a-loading-mask', loading, 240);
  return (
    <div {...pickDataAttrs(rest)} ref={ref} className={cx('a-loading-mask-wrapper', className)} style={rest.style}>
      {children}
      {rendered ? (
        <div
          className={cx('a-loading-mask', fullscreen && 'a-loading-mask--fullscreen', transitionClass)}
          style={fullscreen ? { zIndex } : undefined}
        >
          <Spinner className="a-loading-mask__spinner" />
          {text ? <span className="a-loading-mask__text">{text}</span> : null}
        </div>
      ) : null}
    </div>
  );
});

// wait for the fade-out transition before unmounting
const LOADING_MASK_DESTROY_DELAY = 250;

interface LoadingMaskHostState {
  visible: boolean;
  text: string;
  zIndex: number;
}

interface FullscreenMaskRecord {
  node: HTMLDivElement;
  root: ReturnType<typeof createRoot>;
  setState?: (state: LoadingMaskHostState) => void;
  desired: LoadingMaskHostState;
}

let fullscreenMask: FullscreenMaskRecord | null = null;
let loadingMaskDestroyTimeout: number | undefined;

const LoadingMaskHost = ({ register }: { register: (set: (state: LoadingMaskHostState) => void) => void }) => {
  const [state, setState] = useState<LoadingMaskHostState>({ visible: false, text: '', zIndex: 2000 });
  useEffect(() => {
    register(setState);
  }, []);
  return <LoadingMask loading={state.visible} text={state.text} zIndex={state.zIndex} fullscreen />;
};

const applyLoadingMaskState = () => {
  fullscreenMask?.setState?.({ ...fullscreenMask.desired });
};

const showLoadingMask = (options: LoadingMaskShowOptions = {}) => {
  if (typeof document === 'undefined') return;
  if (loadingMaskDestroyTimeout !== undefined) {
    window.clearTimeout(loadingMaskDestroyTimeout);
    loadingMaskDestroyTimeout = undefined;
  }
  if (!fullscreenMask) {
    const node = document.createElement('div');
    document.body.appendChild(node);
    const root = createRoot(node);
    fullscreenMask = { node, root, desired: { visible: false, text: '', zIndex: 2000 } };
    root.render(
      <LoadingMaskHost
        register={(set) => {
          if (!fullscreenMask) return;
          fullscreenMask.setState = set;
          applyLoadingMaskState();
        }}
      />,
    );
  }
  fullscreenMask.desired = {
    visible: true,
    text: options.text || '',
    zIndex: typeof options.zIndex === 'number' ? options.zIndex : fullscreenMask.desired.zIndex,
  };
  applyLoadingMaskState();
};

const hideLoadingMask = () => {
  if (!fullscreenMask || loadingMaskDestroyTimeout !== undefined) return;
  fullscreenMask.desired = { ...fullscreenMask.desired, visible: false };
  applyLoadingMaskState();
  loadingMaskDestroyTimeout = window.setTimeout(() => {
    if (!fullscreenMask) return;
    const record = fullscreenMask;
    fullscreenMask = null;
    loadingMaskDestroyTimeout = undefined;
    record.root.unmount();
    record.node.remove();
  }, LOADING_MASK_DESTROY_DELAY);
};

export const loadingMask = {
  show: showLoadingMask,
  hide: hideLoadingMask,
};

// A clean data table with surface treatment.
export const Table = forwardRef<HTMLDivElement, AnyUIReactProps>(function Table(
  {
    className,
    columns = [] as TableColumn[],
    data = [] as TableRow[],
    striped = false,
    hoverable = true,
    round = true,
    emptyText = 'No data',
    empty,
    renderCell,
    onRowClick,
    ...rest
  },
  ref,
) {
  const container = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => container.current!);
  useLayoutEffect(() => observeTableScroll(container.current!), []);
  const getColStyle = (column: TableColumn): React.CSSProperties | undefined =>
    column.width !== undefined ? { width: formatStyleSize(column.width) } : undefined;
  const getCellStyle = (column: TableColumn): React.CSSProperties | undefined =>
    column.align && column.align !== 'left' ? { textAlign: column.align } : undefined;
  const formatCell = (value: unknown) => (value === null || value === undefined ? '' : String(value));
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={container}
      className={cx('a-table', striped && 'a-table--striped', hoverable && 'a-table--hoverable', round && 'a-table--round', className)}
      style={rest.style}
    >
      <table className="a-table__inner">
        <colgroup>
          {columns.map((column: TableColumn) => (
            <col key={column.key} style={getColStyle(column)} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((column: TableColumn) => (
              <th scope="col" key={column.key} className="a-table__th" style={getCellStyle(column)}>
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        {data.length ? (
          <tbody>
            {data.map((row: TableRow, index: number) => (
              <tr
                key={index}
                className="a-table__row"
                tabIndex={onRowClick ? 0 : undefined}
                onClick={() => onRowClick?.(row, index)}
                onKeyDown={(event) => {
                  if (onRowClick && event.target === event.currentTarget) {
                    activateOnKey(event.nativeEvent, () => onRowClick(row, index));
                  }
                }}
              >
                {columns.map((column: TableColumn) => (
                  <td key={column.key} className="a-table__td" style={getCellStyle(column)}>
                    {renderCell?.(column, row, row[column.key], index) ?? formatCell(row[column.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ) : null}
      </table>
      {!data.length ? <div className="a-table__empty">{renderContent(empty, <Empty text={emptyText} />)}</div> : null}
    </div>
  );
});

export const Slider = forwardRef<HTMLDivElement, AnyUIReactProps>(function Slider(
  {
    className,
    modelValue = 0,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    showTooltip = true,
    width,
    onUpdateModelValue,
    onChange,
    ...rest
  },
  ref,
) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const clampToStep = (raw: number) => sliderValue(raw, min, max, step);
  const [value, setValue] = useState(clampToStep(Number(modelValue)));
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const valueRef = useRef(value);
  const control = useControlField(rest, () => {
    const next = clampToStep(min);
    valueRef.current = next;
    setValue(next);
    onUpdateModelValue?.(next);
  });
  useEffect(() => {
    const next = clampToStep(Number(modelValue));
    valueRef.current = next;
    setValue(next);
  }, [modelValue, min, max, step]);
  const commit = (raw: number) => {
    const next = clampToStep(raw);
    if (next === valueRef.current) return;
    valueRef.current = next;
    setValue(next);
    onUpdateModelValue?.(next);
  };
  const valueFromPointer = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return valueRef.current;
    const rect = track.getBoundingClientRect();
    if (!rect.width) return valueRef.current;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return min + ratio * (max - min);
  };
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    const target = e.currentTarget;
    target.focus({ preventScroll: true });
    target.setPointerCapture(e.pointerId);
    setDragging(true);
    commit(valueFromPointer(e.clientX));
    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId === e.pointerId) commit(valueFromPointer(moveEvent.clientX));
    };
    const handleUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== e.pointerId) return;
      target.removeEventListener('pointermove', handleMove);
      target.removeEventListener('pointerup', handleUp);
      target.removeEventListener('pointercancel', handleUp);
      target.removeEventListener('lostpointercapture', handleUp);
      if (target.hasPointerCapture(upEvent.pointerId)) target.releasePointerCapture(upEvent.pointerId);
      setDragging(false);
      onChange?.(valueRef.current);
      control.notifyChange();
    };
    target.addEventListener('pointermove', handleMove);
    target.addEventListener('pointerup', handleUp);
    target.addEventListener('pointercancel', handleUp);
    target.addEventListener('lostpointercapture', handleUp);
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const next = sliderKeyValue(e.key, valueRef.current, min, max, step);
    if (next === undefined) return;
    e.preventDefault();
    if (next === valueRef.current) return;
    commit(next);
    onChange?.(valueRef.current);
    control.notifyChange();
  };
  const percent = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const tooltipVisible = showTooltip && !disabled && (dragging || hovering);
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      {...control.attributes}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-disabled={disabled}
      className={cx('a-slider', disabled && 'a-slider--disabled', dragging && 'a-slider--dragging', className)}
      style={{ width: formatStyleSize(width), ...rest.style }}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
    >
      <div ref={trackRef} className="a-slider__track">
        <div className="a-slider__fill" style={{ width: percent + '%' }} />
        <div
          className="a-slider__thumb"
          style={{ left: percent + '%' }}
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
        >
          {tooltipVisible ? <div className="a-slider__tooltip">{value}</div> : null}
        </div>
      </div>
    </div>
  );
});

export const Progress = forwardRef<HTMLDivElement, AnyUIReactProps>(function Progress(
  {
    className,
    value = 0,
    status = 'primary',
    height,
    width,
    striped = false,
    active = false,
    showLabel = false,
    indeterminate = false,
    size = 'default',
    format,
    ...rest
  },
  ref,
) {
  const percent = Math.min(100, Math.max(0, Number(value)));
  const label = format ? format(percent) : Math.round(percent) + '%';
  const wrapperStyle: React.CSSProperties = {
    width: formatStyleSize(width),
    height: formatStyleSize(height),
    ...rest.style,
  };
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : percent}
      className={cx(
        'a-progress',
        `a-progress--${status}`,
        size !== 'default' && `a-progress--${size}`,
        striped && 'a-progress--striped',
        active && 'a-progress--active',
        indeterminate && 'a-progress--indeterminate',
        className,
      )}
      style={wrapperStyle}
    >
      <div className="a-progress__track">
        <div className="a-progress__fill" style={{ width: percent + '%' }}>
          {striped ? <span className="a-progress__stripes" /> : null}
        </div>
      </div>
      {showLabel && !indeterminate ? <span className="a-progress__label">{label}</span> : null}
    </div>
  );
});

export const ProgressButton = forwardRef<HTMLDivElement, AnyUIReactProps>(function ProgressButton(
  {
    children,
    className,
    value = 0,
    type = 'outline',
    status = 'primary',
    round = false,
    fill = false,
    disabled = false,
    striped = false,
    active = false,
    indeterminate = false,
    size = 'default',
    onClick,
    ...rest
  },
  ref,
) {
  const percent = Math.min(100, Math.max(0, Number(value)));
  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    onClick?.(event);
  };
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    activateOnKey(event.nativeEvent, () => onClick?.(event));
  };
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className={cx(
        'a-progress-button',
        `a-progress-button--${type}`,
        `a-progress-button--${status}`,
        size !== 'default' && `a-progress-button--${size}`,
        round && 'a-progress-button--round',
        fill && 'a-progress-button--fill',
        disabled && 'a-progress-button--disabled',
        striped && 'a-progress-button--striped',
        active && 'a-progress-button--active',
        indeterminate && 'a-progress-button--indeterminate',
        className,
      )}
      style={{ '--a-progress-button-progress': percent + '%', ...rest.style } as React.CSSProperties}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <div className="a-progress-button__bar" style={{ width: percent + '%' }}>
        {striped ? <span className="a-progress-button__stripes" /> : null}
      </div>
      <span className="a-progress-button__inner">{children}</span>
      {type === 'solid' && !indeterminate ? (
        <span className="a-progress-button__inner a-progress-button__inner-fill" aria-hidden="true" inert>{children}</span>
      ) : null}
    </div>
  );
});

export const OtpInput = forwardRef<HTMLDivElement, AnyUIReactProps>(function OtpInput(
  {
    className,
    modelValue = '',
    length = 6,
    size = 'default',
    disabled = false,
    masked = false,
    autoFocus = false,
    onUpdateModelValue,
    onComplete,
    ...rest
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const formItem = useContext(FormItemContext);
  const [value, setValue] = useState(() => otpValue(modelValue, length));
  const [activeIndex, setActiveIndex] = useState(() => otpIndex(value.length, value, length));
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    const next = otpValue(modelValue, length);
    setValue(next);
    setActiveIndex((index) => otpIndex(next === value ? index : next.length, next, length));
  }, [modelValue, length]);
  useLayoutEffect(() => selectOtpCell(inputRef.current, activeIndex), [value, activeIndex]);
  useEffect(() => {
    if (autoFocus && !disabled) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus, disabled]);
  const update = (raw: string, index: number) => {
    if (disabled) return;
    const next = otpValue(raw, length);
    const active = otpIndex(index, next, length);
    setActiveIndex(active);
    if (inputRef.current) inputRef.current.value = next;
    selectOtpCell(inputRef.current, active);
    if (next === value) return;
    setValue(next);
    onUpdateModelValue?.(next);
    formItem?.notifyChange();
    if (next.length === otpLength(length)) onComplete?.(next);
  };
  useFieldClear(formItem?.clearSignal, () => {
    setValue('');
    setActiveIndex(0);
    onUpdateModelValue?.('');
  });
  const focusAt = (index: number) => {
    if (disabled) return;
    const active = otpIndex(index, value, length);
    inputRef.current?.focus({ preventScroll: true });
    setActiveIndex(active);
    selectOtpCell(inputRef.current, active);
  };
  const cells = Array.from({ length: otpLength(length) }, (_, index) => value[index] || '');
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx(
        'a-otp-input',
        size !== 'default' && `a-otp-input--${size}`,
        disabled && 'a-otp-input--disabled',
        className,
      )}
      style={rest.style}
      role="group"
      aria-disabled={disabled}
      onPointerDown={(e) => {
        e.preventDefault();
        focusAt(value.length);
      }}
    >
      <input
        ref={inputRef}
        className="a-otp-input__hidden-input"
        type={masked ? 'password' : 'text'}
        value={value}
        aria-label={rest['aria-label'] || 'One-time code'}
        {...fieldAttrs(formItem, rest)}
        name={rest.name}
        inputMode="numeric"
        autoComplete="one-time-code"
        disabled={disabled}
        onKeyDown={(e) => otpKeydown(e.nativeEvent, activeIndex, value, update)}
        onChange={(e) => {
          if (!(e.nativeEvent as InputEvent).isComposing) otpInput(e.currentTarget, length, update);
        }}
        onCompositionEnd={(e) => otpInput(e.currentTarget, length, update)}
        onPaste={(e) => otpPaste(e.nativeEvent, length, update)}
        onFocus={() => {
          setFocused(true);
          selectOtpCell(inputRef.current, activeIndex);
        }}
        onBlur={() => { setFocused(false); formItem?.notifyBlur(); }}
      />
      {cells.map((char, index) => (
        <div
          key={index}
          className={cx(
            'a-otp-input__cell',
            char && 'a-otp-input__cell--filled',
            focused && index === activeIndex && 'a-otp-input__cell--active',
          )}
          aria-hidden="true"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            focusAt(index);
          }}
        >
          {char ? <span className="a-otp-input__char">{masked ? '•' : char}</span> : null}
        </div>
      ))}
    </div>
  );
});

const buildScrollFadeStyle = (options?: Record<string, any>): React.CSSProperties | undefined => {
  if (!options) return undefined;
  const style: React.CSSProperties = {};
  const setVar = (key: string, value: string | number | undefined) => {
    if (typeof value !== 'undefined') {
      (style as Record<string, string | undefined>)[key] = formatStyleSize(value);
    }
  };
  setVar('--a-scroll-fade-size', options.size);
  setVar('--a-scroll-fade-top-size', options.topSize);
  setVar('--a-scroll-fade-bottom-size', options.bottomSize);
  setVar('--a-scroll-fade-start-size', options.startSize);
  setVar('--a-scroll-fade-end-size', options.endSize);
  setVar('--a-scroll-fade-reveal', options.reveal);
  return style;
};

const getScrollFadeAxis = (options: boolean | Record<string, any> | undefined, fallback: string) => {
  if (!options) return undefined;
  return options === true ? fallback : options.axis ?? fallback;
};

const getScrollFadeClass = (axis?: string) =>
  axis
    ? cx(
        'a-scroll-fade',
        axis === 'vertical' && 'a-scroll-fade--vertical',
        axis === 'horizontal' && 'a-scroll-fade--horizontal',
        axis === 'both' && 'a-scroll-fade--both',
      )
    : undefined;

export const ScrollFade = forwardRef<HTMLDivElement, AnyUIReactProps>(function ScrollFade(
  {
    children,
    className,
    axis = 'vertical',
    size,
    topSize,
    bottomSize,
    startSize,
    endSize,
    reveal,
    height,
    maxHeight,
    fill = false,
    scrollBehavior = 'smooth',
    ...rest
  },
  ref,
) {
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      role="group"
      tabIndex={rest.tabIndex ?? 0}
      aria-label={rest['aria-label'] || 'Scrollable content'}
      onKeyDown={(e) => scrollOnKey(e.nativeEvent, e.currentTarget)}
      className={cx(
        getScrollFadeClass(axis),
        fill && 'a-scroll-fade--fill',
        className,
      )}
      style={{
        ...buildScrollFadeStyle({ size, topSize, bottomSize, startSize, endSize, reveal }),
        height: formatStyleSize(height),
        maxHeight: formatStyleSize(maxHeight),
        scrollBehavior,
        ...rest.style,
      }}
    >
      {children}
    </div>
  );
});

export const ScrollArea = forwardRef<HTMLDivElement, AnyUIReactProps>(function ScrollArea(
  { children, className, height, maxHeight, fill = false, horizontal = false, scrollBehavior = 'smooth', scrollFade = false, ...rest },
  ref,
) {
  // the bars are inset 2px from each edge (see the shared styles)
  const BAR_INSET = 2;
  const MIN_THUMB_SIZE = 20;
  const AUTO_HIDE_DELAY = 800;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const hoveringBarRef = useRef(false);
  const draggingRef = useRef<string | undefined>(undefined);
  const hideTimerRef = useRef<number | undefined>(undefined);
  const [metrics, setMetrics] = useState({
    scrollTop: 0,
    scrollLeft: 0,
    scrollHeight: 0,
    scrollWidth: 0,
    clientHeight: 0,
    clientWidth: 0,
  });
  const [barsVisible, setBarsVisible] = useState(false);
  const [draggingAxis, setDraggingAxis] = useState<string | undefined>(undefined);
  const updateMetrics = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setMetrics({
      scrollTop: viewport.scrollTop,
      scrollLeft: viewport.scrollLeft,
      scrollHeight: viewport.scrollHeight,
      scrollWidth: viewport.scrollWidth,
      clientHeight: viewport.clientHeight,
      clientWidth: viewport.clientWidth,
    });
  };
  const showBars = () => {
    setBarsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      if (!draggingRef.current && !hoveringBarRef.current) setBarsVisible(false);
    }, AUTO_HIDE_DELAY);
  };
  useEffect(() => {
    updateMetrics();
    const observer = new ResizeObserver(() => updateMetrics());
    if (viewportRef.current) observer.observe(viewportRef.current);
    if (contentRef.current) observer.observe(contentRef.current);
    return () => {
      observer.disconnect();
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);
  const computeThumb = (clientSize: number, scrollSize: number, scrollOffset: number) => {
    const trackSize = Math.max(0, clientSize - BAR_INSET * 2);
    const size = Math.min(trackSize, Math.max(MIN_THUMB_SIZE, (clientSize / scrollSize) * trackSize));
    const maxScroll = scrollSize - clientSize;
    const offset = maxScroll > 0 ? (scrollOffset / maxScroll) * (trackSize - size) : 0;
    return { size, offset, trackSize };
  };
  const vScrollable = metrics.scrollHeight > metrics.clientHeight + 1;
  const hScrollable = metrics.scrollWidth > metrics.clientWidth + 1;
  const vThumb = computeThumb(metrics.clientHeight, metrics.scrollHeight, metrics.scrollTop);
  const hThumb = computeThumb(metrics.clientWidth, metrics.scrollWidth, metrics.scrollLeft);
  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>, axis: string) => {
    const viewport = viewportRef.current;
    if (!viewport || e.button !== 0) return;
    e.preventDefault();
    const thumb = e.currentTarget;
    thumb.setPointerCapture(e.pointerId);
    draggingRef.current = axis;
    setDraggingAxis(axis);
    const vertical = axis === 'vertical';
    const startPointer = vertical ? e.clientY : e.clientX;
    const startScroll = vertical ? viewport.scrollTop : viewport.scrollLeft;
    const thumbInfo = vertical ? vThumb : hThumb;
    const maxScroll = vertical
      ? metrics.scrollHeight - metrics.clientHeight
      : metrics.scrollWidth - metrics.clientWidth;
    const draggable = thumbInfo.trackSize - thumbInfo.size;
    const handleMove = (moveEvent: PointerEvent) => {
      if (draggable <= 0) return;
      const delta = (vertical ? moveEvent.clientY : moveEvent.clientX) - startPointer;
      const next = startScroll + (delta / draggable) * maxScroll;
      if (vertical) viewport.scrollTop = next;
      else viewport.scrollLeft = next;
    };
    const handleUp = (upEvent: PointerEvent) => {
      thumb.removeEventListener('pointermove', handleMove);
      thumb.removeEventListener('pointerup', handleUp);
      thumb.removeEventListener('pointercancel', handleUp);
      if (thumb.hasPointerCapture(upEvent.pointerId)) thumb.releasePointerCapture(upEvent.pointerId);
      draggingRef.current = undefined;
      setDraggingAxis(undefined);
      showBars();
    };
    thumb.addEventListener('pointermove', handleMove);
    thumb.addEventListener('pointerup', handleUp);
    thumb.addEventListener('pointercancel', handleUp);
  };
  // clicking the track pages the viewport towards the click position
  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>, axis: string) => {
    const viewport = viewportRef.current;
    if (!viewport || e.button !== 0 || e.target !== e.currentTarget) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const vertical = axis === 'vertical';
    const clickOffset = vertical ? e.clientY - rect.top : e.clientX - rect.left;
    const thumbInfo = vertical ? vThumb : hThumb;
    const page = vertical ? metrics.clientHeight : metrics.clientWidth;
    const direction = clickOffset < thumbInfo.offset ? -1 : 1;
    viewport.scrollBy({
      top: vertical ? direction * page : 0,
      left: vertical ? 0 : direction * page,
      behavior: scrollBehavior,
    });
  };
  const handleBarLeave = () => {
    hoveringBarRef.current = false;
    showBars();
  };
  const scrollFadeAxis = getScrollFadeAxis(scrollFade, horizontal ? 'both' : 'vertical');
  const scrollFadeOptions = scrollFade && scrollFade !== true ? scrollFade : undefined;
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-scroll-area', fill && 'a-scroll-area--fill', horizontal && 'a-scroll-area--horizontal', className)}
      style={rest.style}
    >
      <div
        ref={viewportRef}
        role="group"
        tabIndex={rest.tabIndex ?? 0}
        aria-label={rest['aria-label'] || 'Scrollable content'}
        aria-labelledby={rest['aria-labelledby']}
        onKeyDown={(e) => scrollOnKey(e.nativeEvent, e.currentTarget)}
        className={cx('a-scroll-area__viewport', getScrollFadeClass(scrollFadeAxis))}
        style={{
          height: formatStyleSize(height),
          maxHeight: formatStyleSize(maxHeight),
          scrollBehavior,
          ...buildScrollFadeStyle(scrollFadeOptions),
        }}
        onScroll={() => {
          updateMetrics();
          showBars();
        }}
      >
        <div ref={contentRef} className="a-scroll-area__content">
          {children}
        </div>
      </div>
      {vScrollable ? (
        <div
          className={cx('a-scroll-area__bar', 'a-scroll-area__bar--vertical', barsVisible && 'a-scroll-area__bar--visible')}
          onPointerEnter={() => {
            hoveringBarRef.current = true;
          }}
          onPointerLeave={handleBarLeave}
          onPointerDown={(e) => handleTrackPointerDown(e, 'vertical')}
        >
          <div
            className={cx('a-scroll-area__thumb', draggingAxis === 'vertical' && 'a-scroll-area__thumb--dragging')}
            style={{ height: vThumb.size + 'px', transform: 'translateY(' + vThumb.offset + 'px)' }}
            onPointerDown={(e) => handleThumbPointerDown(e, 'vertical')}
          />
        </div>
      ) : null}
      {horizontal && hScrollable ? (
        <div
          className={cx('a-scroll-area__bar', 'a-scroll-area__bar--horizontal', barsVisible && 'a-scroll-area__bar--visible')}
          onPointerEnter={() => {
            hoveringBarRef.current = true;
          }}
          onPointerLeave={handleBarLeave}
          onPointerDown={(e) => handleTrackPointerDown(e, 'horizontal')}
        >
          <div
            className={cx('a-scroll-area__thumb', draggingAxis === 'horizontal' && 'a-scroll-area__thumb--dragging')}
            style={{ width: hThumb.size + 'px', transform: 'translateX(' + hThumb.offset + 'px)' }}
            onPointerDown={(e) => handleThumbPointerDown(e, 'horizontal')}
          />
        </div>
      ) : null}
    </div>
  );
});

type TabsContextValue = {
  selected: string | number | undefined;
  focusValue: string | number | undefined;
  select: (value: string | number) => void;
  tabId: (value: string | number) => string;
  panelId: (value: string | number) => string;
};

const TabsContext = createContext<TabsContextValue | undefined>(undefined);

const resolveTabValue = (value: string | number | undefined, index: number): string | number =>
  typeof value === 'undefined' ? index : value;

// Fragments do not introduce another Tabs scope.
const flattenTabChildren = (children: React.ReactNode, prefix = ''): React.ReactElement<AnyUIReactProps>[] =>
  React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<AnyUIReactProps>(child)) return [];
    const key = `${prefix}${child.key}`;
    return child.type === Fragment
      ? flattenTabChildren(child.props.children, `${key}/`)
      : [React.cloneElement(child, { key })];
  });

const moveTabFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
  const bar = event.currentTarget.closest('[role="tablist"]');
  const tabs = Array.from(bar?.querySelectorAll<HTMLElement>('[role="tab"]:not([aria-disabled="true"])') ?? [])
    .filter((tab) => tab.closest('[role="tablist"]') === bar);
  const current = tabs.indexOf(event.currentTarget);
  if (!tabs.length) return;
  let next: number;
  if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
  else if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = tabs.length - 1;
  else return;
  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
};

export const Tabs = forwardRef<HTMLDivElement, AnyUIReactProps>(function Tabs(
  {
    children,
    className,
    modelValue,
    type = 'default',
    size = 'default',
    position = 'top',
    autoSelect = true,
    onUpdateModelValue,
    onChange,
    ...rest
  },
  ref,
) {
  const id = useId();
  const [internalValue, setInternalValue] = useState<string | number | undefined>(modelValue);
  useEffect(() => setInternalValue(modelValue), [modelValue]);

  const childArray = flattenTabChildren(children);
  const tabs = childArray.filter((c) => (c.type as any)?.__anyuiRole === 'tab');
  const panels = childArray.filter((c) => (c.type as any)?.__anyuiRole === 'panel');
  const firstIndex = tabs.findIndex((tab) => !tab.props.disabled);
  const firstValue = firstIndex < 0 ? undefined : resolveTabValue(tabs[firstIndex].props.value, firstIndex);
  const selected = internalValue ?? (autoSelect ? firstValue : undefined);
  const focusValue = tabs.some((tab, index) => !tab.props.disabled && resolveTabValue(tab.props.value, index) === selected)
    ? selected : firstValue;

  const ctx: TabsContextValue = {
    selected,
    focusValue,
    select: (value) => {
      setInternalValue(value);
      onUpdateModelValue?.(value);
      onChange?.(value);
    },
    tabId: (value) => `${id}-tab-${typeof value}-${encodeURIComponent(String(value))}`,
    panelId: (value) => `${id}-panel-${typeof value}-${encodeURIComponent(String(value))}`,
  };

  return (
    <TabsContext.Provider value={ctx}>
      <div
        {...pickDataAttrs(rest)}
        ref={ref}
        style={rest.style}
        className={cx(
          'a-tabs',
          `a-tabs--${type}`,
          size !== 'default' && `a-tabs--${size}`,
          position !== 'top' && `a-tabs--${position}`,
          className,
        )}
      >
        <div className="a-tabs__bar" role="tablist" aria-orientation="horizontal">
          {tabs.map((tab, index) => React.cloneElement(tab, { __tabIndex: index }))}
        </div>
        <div className="a-tabs__content">
          {panels.map((panel, index) => React.cloneElement(panel, { __tabIndex: index }))}
        </div>
      </div>
    </TabsContext.Provider>
  );
});

export const Tab = forwardRef<HTMLDivElement, AnyUIReactProps>(function Tab(
  { children, className, value, __tabIndex = 0, disabled = false, icon, ...rest },
  ref,
) {
  const ctx = useContext(TabsContext);
  const resolvedValue = resolveTabValue(value, __tabIndex);
  const active = ctx?.selected === resolvedValue;

  const handleClick = () => {
    if (!disabled) ctx?.select(resolvedValue);
  };

  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      id={ctx?.tabId(resolvedValue)}
      style={rest.style}
      className={cx('a-tab', active && 'a-tab--active', disabled && 'a-tab--disabled', className)}
      role="tab"
      aria-controls={ctx?.panelId(resolvedValue)}
      aria-selected={active}
      aria-disabled={disabled}
      tabIndex={!disabled && (!ctx || ctx.focusValue === resolvedValue) ? 0 : -1}
      onClick={handleClick}
      onKeyDown={(event) => {
        if (disabled || event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleClick();
        } else {
          moveTabFocus(event);
        }
      }}
    >
      {icon ? <Icon className="a-tab__icon" icon={icon} /> : null}
      <span className="a-tab__label">{children}</span>
    </div>
  );
});

(Tab as any).__anyuiRole = 'tab';

export const TabPanel = forwardRef<HTMLDivElement, AnyUIReactProps>(function TabPanel(
  { children, className, value, __tabIndex = 0, keepAlive = false, lazy = false, ...rest },
  ref,
) {
  const ctx = useContext(TabsContext);
  const resolvedValue = resolveTabValue(value, __tabIndex);
  const active = ctx?.selected === resolvedValue;
  const [visited, setVisited] = useState(active);
  useEffect(() => { if (active) setVisited(true); }, [active]);
  if (!active && !keepAlive && !(lazy && visited)) return null;
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      id={ctx?.panelId(resolvedValue)}
      style={rest.style}
      className={cx('a-tab-panel', active && 'a-tab-panel--active', className)}
      role="tabpanel"
      aria-labelledby={ctx?.tabId(resolvedValue)}
      hidden={!active}
    >
      {children}
    </div>
  );
});

(TabPanel as any).__anyuiRole = 'panel';

type AccordionContextValue = {
  isExpanded: (key: string | number) => boolean;
  toggle: (key: string | number) => void;
};

const AccordionContext = createContext<AccordionContextValue | undefined>(undefined);

const normalizeAccordionValue = (value: unknown): Array<string | number> => {
  if (Array.isArray(value)) return value as Array<string | number>;
  if (typeof value === 'undefined' || value === null) return [];
  return [value as string | number];
};

export const Accordion = forwardRef<HTMLDivElement, AnyUIReactProps>(function Accordion(
  { children, className, modelValue, mode = 'single', collapsible = true, border = true, round = false, onUpdateModelValue, onChange, ...rest },
  ref,
) {
  const [internalValue, setInternalValue] = useState<string | number | Array<string | number> | undefined>(modelValue);
  useEffect(() => setInternalValue(modelValue), [modelValue]);
  const isExpanded = (key: string | number) => normalizeAccordionValue(internalValue).includes(key);

  const toggle = (key: string | number) => {
    const active = normalizeAccordionValue(internalValue);
    let next: string | number | Array<string | number> | undefined;
    if (mode === 'single') {
      if (active.includes(key)) {
        if (!collapsible) return;
        next = undefined;
      } else {
        next = key;
      }
    } else {
      next = active.includes(key) ? active.filter((v) => v !== key) : [...active, key];
    }
    setInternalValue(next);
    onUpdateModelValue?.(next);
    onChange?.(next);
  };

  const ctx: AccordionContextValue = { isExpanded, toggle };
  let index = 0;
  const assignIndices = (nodes: React.ReactNode): React.ReactNode =>
    React.Children.map(nodes, (child) => {
      if (!React.isValidElement<AnyUIReactProps>(child)) return child;
      if (child.type === Fragment) return React.cloneElement(child, {}, assignIndices(child.props.children));
      return child.type === AccordionItem ? React.cloneElement(child, { __itemIndex: index++ }) : child;
    });

  return (
    <AccordionContext.Provider value={ctx}>
      <div
        {...pickDataAttrs(rest)}
        ref={ref}
        className={cx('a-accordion', border && 'a-accordion--border', round && 'a-accordion--round', className)}
      >
        {assignIndices(children)}
      </div>
    </AccordionContext.Provider>
  );
});

export const AccordionItem = forwardRef<HTMLDivElement, AnyUIReactProps>(function AccordionItem(
  { children, className, value, __itemIndex = 0, title = '', icon = '', expandIcon = 'ic:round-keyboard-arrow-down', disabled = false, header, ...rest },
  ref,
) {
  const ctx = useContext(AccordionContext);
  const key = value ?? __itemIndex;
  const expanded = ctx?.isExpanded(key) ?? false;
  const toggle = () => {
    if (disabled) return;
    ctx?.toggle(key);
  };
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle();
    }
  };
  return (
    <div
      {...pickDataAttrs(rest)}
      ref={ref}
      className={cx('a-accordion-item', expanded && 'a-accordion-item--expanded', disabled && 'a-accordion-item--disabled', className)}
    >
      <div
        className="a-accordion-item__header"
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={expanded}
        aria-disabled={disabled}
        onClick={toggle}
        onKeyDown={handleKeyDown}
      >
        {icon ? <Icon className="a-accordion-item__icon" icon={icon} /> : null}
        <span className="a-accordion-item__title">{header ?? title}</span>
        <span className="a-accordion-item__arrow">
          <Icon icon={expandIcon} />
        </span>
      </div>
      <Collapse visible={expanded} alwaysRender>
        <div className="a-accordion-item__content">{children}</div>
      </Collapse>
    </div>
  );
});

export const buildInstaller = (componentList: React.ComponentType<any>[]) => componentList;

const defaultComponentList: React.ComponentType<any>[] = [
  Badge,
  Breadcrumb,
  InputNumber,
  Autocomplete,
  Skeleton,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  ClickableText,
  Collapse,
  Accordion,
  Drawer,
  Float,
  Form,
  FormItem,
  GradientText,
  Input,
  Image,
  Message,
  Layout,
  Loading,
  Popper,
  PopupMenu,
  Radio,
  RadioGroup,
  RadioButtonGroup,
  Split,
  Select,
  Step,
  Spinner,
  Tabs,
  Tag,
  Textarea,
  Upload,
  AccordionItem,
  Alert,
  Avatar,
  Chat,
  ConfirmModal,
  Content,
  Dialog,
  DropdownMenu,
  Empty,
  Footer,
  Grid,
  GridRow,
  GridCol,
  Header,
  Item,
  Kbd,
  ListMenu,
  ListMenuItem,
  ListView,
  ListViewItem,
  LoadingMask,
  Masonry,
  OtpInput,
  Pagination,
  Popup,
  Progress,
  ProgressButton,
  QrCode,
  RadioButton,
  ScrollArea,
  ScrollFade,
  Side,
  Slider,
  Switch,
  Table,
  Tab,
  TabPanel,
  Toast,
  Tooltip,
  VirtualList,
  VirtualListItem,
];

export default {
  components: defaultComponentList,
  buildInstaller,
  message,
};
