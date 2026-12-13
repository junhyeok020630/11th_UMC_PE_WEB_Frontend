import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteRating } from "@/api/ratings/delete-rating";
import { ratingQueryKeys } from "@/api/ratings/rating-query-keys";
import type { Rating } from "@/api/ratings/models";

export function useDeleteRatingMutation(memberId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRating,
    onSuccess: (_response, ratingId) => {
      queryClient.setQueryData<Rating[]>(
        ratingQueryKeys.member(memberId),
        (previous = []) =>
          previous.filter((rating) => rating.ratingId !== ratingId),
      );
    },
  });
}
