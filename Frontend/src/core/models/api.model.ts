export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  totalResults: number;
  currentPage: number;
  totalPages: number;
}

export interface CloudinaryAsset {
  public_id: string;
  url: string;
}
