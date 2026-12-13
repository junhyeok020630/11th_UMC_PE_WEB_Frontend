import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createRating } from "@/api/ratings/create-rating";
import { ratingQueryKeys } from "@/api/ratings/rating-query-keys";
import type { Rating } from "@/api/ratings/models";

export function useCreateRatingMutation(memberId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRating,
    onSuccess: (response) => {
      queryClient.setQueryData<Rating[]>(
        ratingQueryKeys.member(memberId),
        (previous = []) => [response.result, ...previous],
      );
    },
  });
}
