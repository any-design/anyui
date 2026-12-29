import type { ComponentResolver } from 'unplugin-vue-components';

type NameBlacklist = (string | RegExp)[];

// Keep the resolver independent of Vue and the component runtime. The packed
// consumer check verifies this list against every public A-prefixed export.
const componentNames = new Set([
  'AAccordion',
  'AAccordionItem',
  'AAlert',
  'AAutocomplete',
  'AAvatar',
  'ABadge',
  'ABreadcrumb',
  'AButton',
  'ACard',
  'AChat',
  'ACheckbox',
  'ACheckboxGroup',
  'AClickableText',
  'ACollapse',
  'AConfirmModal',
  'AContent',
  'ADialog',
  'ADrawer',
  'ADropdownMenu',
  'AEmpty',
  'AFloat',
  'AFooter',
  'AForm',
  'AFormItem',
  'AGradientText',
  'AGrid',
  'AGridCol',
  'AGridRow',
  'AHeader',
  'AImage',
  'AInput',
  'AInputNumber',
  'AItem',
  'AKbd',
  'ALayout',
  'AListMenu',
  'AListMenuItem',
  'AListView',
  'AListViewItem',
  'ALoading',
  'ALoadingMask',
  'AMasonry',
  'AMessage',
  'AOtpInput',
  'APagination',
  'APopper',
  'APopup',
  'APopupMenu',
  'AProgress',
  'AProgressButton',
  'AQrCode',
  'ARadio',
  'ARadioButton',
  'ARadioButtonGroup',
  'ARadioGroup',
  'AScrollArea',
  'AScrollFade',
  'ASelect',
  'ASide',
  'ASkeleton',
  'ASlider',
  'ASpinner',
  'ASplit',
  'AStep',
  'ASwitch',
  'ATab',
  'ATabPanel',
  'ATable',
  'ATabs',
  'ATag',
  'ATextarea',
  'AToast',
  'ATooltip',
  'AUpload',
  'AVirtualList',
  'AVirtualListItem',
]);

const linkedStyles: Record<string, string[]> = {
  accordionItem: ['collapse'],
  autocomplete: ['input'],
  chat: ['virtualList'],
  checkboxGroup: ['checkbox'],
  confirmModal: ['dialog', 'popup', 'button'],
  dialog: ['popup', 'button'],
  dropdownMenu: ['popper', 'popupMenu'],
  grid: ['gridRow', 'gridCol'],
  gridRow: ['gridCol'],
  inputNumber: ['input'],
  listMenu: ['listMenuItem'],
  loadingMask: ['spinner'],
  message: ['messageContainer'],
  popupMenu: ['popper'],
  radioButtonGroup: ['radioButton'],
  radioGroup: ['radio'],
  scrollArea: ['scrollFade'],
  select: ['input'],
  table: ['empty'],
  toast: ['toastContainer'],
  tooltip: ['popper'],
};

const noOwnStyle = new Set(['checkboxGroup', 'virtualListItem']);

export interface AnyUIResolverOptions {
  styleType?: 'scss' | 'css';
  importStyle?: boolean;
  importSource?: string;
  blacklist?: NameBlacklist;
}

const getSideEffects = (name: string, options: AnyUIResolverOptions) => {
  const { styleType = 'css', importStyle = true } = options;
  if (!importStyle) return;
  const id = name[1].toLowerCase() + name.slice(2);
  const styles = [...(noOwnStyle.has(id) ? [] : [id]), ...(linkedStyles[id] ?? [])];
  if (styles.length) {
    return styles.map((style) => `@any-design/anyui/styles/components/${style}.${styleType}`);
  }
};

const isNameExcluded = (name: string, blacklist?: NameBlacklist) =>
  blacklist?.some((pattern) => {
    if (typeof pattern === 'string') return name === pattern;
    // A global or sticky regex must give the same answer on repeated lookups.
    return new RegExp(pattern).test(name);
  });

export function AnyUIResolver(options: AnyUIResolverOptions = {}) {
  const { importSource = '@any-design/anyui/vue' } = options;

  return {
    type: 'component',
    resolve: (name: string) => {
      if (!componentNames.has(name) || isNameExcluded(name, options.blacklist)) {
        return;
      }
      return {
        name: name.slice(1),
        from: importSource,
        sideEffects: getSideEffects(name, options),
      };
    },
  } satisfies ComponentResolver;
}
