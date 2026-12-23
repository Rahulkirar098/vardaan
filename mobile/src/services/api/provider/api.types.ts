/**
 * Standard VARDAAN backend response envelope: `{ success, message, data }`.
 * Endpoints without a payload omit `data` and return `{ success, message }`.
 */
export interface ApiResponse<TData = undefined> {
  success: boolean;
  message: string;
  data?: TData;
  code?: string;
}

export interface ApiSuccessResponse<TData> {
  success: true;
  message: string;
  data: TData;
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
}

export interface ApiPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface ApiPaginatedResponse<TItem> {
  success: boolean;
  message: string;
  data: TItem[];
  pagination: ApiPaginationMeta;
}
