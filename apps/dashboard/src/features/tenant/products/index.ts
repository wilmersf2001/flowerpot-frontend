export { ProductsPage } from "./products-page";

export {
  useProducts,
  useProductOptions,
  stockInBranch,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useRestoreProduct,
  useToggleProductActive,
} from "./lib/products.hooks";
export { useSellableProductOptions } from "./lib/use-sellable-product-options";
export { productsApi } from "./lib/products.api";
export { productKeys } from "./lib/products.keys";
export type {
  ProductRow,
  ProductCategoryRef,
  ProductStock,
  ProductListParams,
  CreateProductInput,
  UpdateProductInput,
} from "./lib/products.types";
