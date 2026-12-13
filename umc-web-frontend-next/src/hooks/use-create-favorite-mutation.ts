import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFavorite } from "@/api/favorites/create-favorite";
import { favoriteQueryKeys } from "@/api/favorites/favorite-query-keys";
import type { Favorite } from "@/api/favorites/models";
import type { FavoriteStatus } from "@/api/favorites/get-favorite-status";

export function useCreateFavoriteMutation(memberId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createFavorite,
    onSuccess: (response) => {
      const favorite = response.result;
      const listKey = favoriteQueryKeys.list(memberId);
      queryClient.setQueryData<Favorite[]>(listKey, (previous = []) => [
        favorite,
        ...previous.filter((item) => item.movieId !== favorite.movieId),
      ]);
      queryClient.setQueryData<FavoriteStatus>(
        favoriteQueryKeys.status(memberId, favorite.movieId),
        { isFavorite: true },
      );
    },
  });
}
