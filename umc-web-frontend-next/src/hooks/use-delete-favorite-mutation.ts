import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteFavorite } from "@/api/favorites/delete-favorite";
import { favoriteQueryKeys } from "@/api/favorites/favorite-query-keys";
import type { Favorite } from "@/api/favorites/models";
import type { FavoriteStatus } from "@/api/favorites/get-favorite-status";

export function useDeleteFavoriteMutation(memberId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteFavorite,
    onSuccess: (_response, movieId) => {
      queryClient.setQueryData<Favorite[]>(
        favoriteQueryKeys.list(memberId),
        (previous = []) => previous.filter((item) => item.movieId !== movieId),
      );
      queryClient.setQueryData<FavoriteStatus>(
        favoriteQueryKeys.status(memberId, movieId),
        { isFavorite: false },
      );
    },
  });
}
