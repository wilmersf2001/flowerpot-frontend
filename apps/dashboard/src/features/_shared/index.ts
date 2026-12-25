/**
 * Kit compartido de los módulos del dashboard (nivel app).
 * Las primitivas visuales puras viven en `@repo/ui`; aquí va el pegamento.
 */
export {
  DataTable,
  type Column,
  type DataTablePagination,
  PAGE_SIZE_OPTIONS,
  DEFAULT_PAGE_SIZE,
} from "./data-table";
export { ResourceHeader } from "./resource-header";
export { SettingsSection } from "./settings-section";
export { RowActions, type RowAction } from "./row-actions";
export {
  StatusBadge,
  ACTIVE_MAP,
  type StatusMap,
  type StatusStyle,
} from "./status-badge";
export { AppDialog } from "./app-dialog";
export { ActiveFilter } from "./active-filter";
export {
  Field,
  TextField,
  TextareaField,
  useFieldBinder,
  type FieldBinding,
} from "./form-field";
export { DateField } from "./date-field";
export { TimeField } from "./time-field";
export { ConfirmDialog } from "./confirm-dialog";
export { CopyRow } from "./copy-row";
export { SearchInput } from "./search-input";
export { useDebouncedValue } from "./use-debounced-value";
export {
  useAsyncOptions,
  type AsyncOptions,
  type UseAsyncOptionsConfig,
} from "./use-async-options";
export { AsyncCombobox, type AsyncComboboxProps } from "./async-combobox";
export { MultiCombobox, type MultiComboboxProps } from "./multi-combobox";
export {
  buildListParams,
  type BaseListParams,
  type ListFilters,
} from "./list-params";
export {
  formatDate,
  formatDateTime,
  formatMoney,
  toDateInputValue,
  toLocalDate,
  splitLines,
  slugify,
  toBoolean,
  toCents,
  fromCents,
  SUPPORTED_CURRENCIES,
  CURRENCY_OPTIONS,
  DEFAULT_CURRENCY,
  isSupportedCurrency,
  type SupportedCurrency,
  EM_DASH,
} from "./format";
export {
  requiredText,
  boundedText,
  optionalText,
  numericText,
  enumFallback,
} from "./form-schema";
export {
  useResourceFormSubmit,
  type ResourceFormSubmitConfig,
} from "./use-resource-form-submit";
export {
  fetchPdf,
  saveBlob,
  filenameFromDisposition,
  pdfErrorMessage,
  type PdfFile,
} from "./pdf";
export { usePdfDownload } from "./use-pdf-download";
export { keepDigits } from "./input-filters";
export { usePagination } from "./use-pagination";
export { ExportExcelButton } from "./export-excel-button";
