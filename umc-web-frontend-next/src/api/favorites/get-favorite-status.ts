import { authApi } from "@/api/auth-api";
import type { FavoriteApiResponse } from "./models";

interface FavoriteStatus {
  isFavorite: boolean;
}

export async function getFavoriteStatus(movieId: number) {
  const response = await authApi
    .get(`favorites/${movieId}`)
    .json<FavoriteApiResponse<FavoriteStatus>>();

  return response.result;
}

export type { FavoriteStatus };
