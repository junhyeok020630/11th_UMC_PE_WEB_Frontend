import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  updateRating,
  type UpdateRatingRequest,
} from "@/api/ratings/update-rating";
import { ratingQueryKeys } from "@/api/ratings/rating-query-keys";
import type { Rating } from "@/api/ratings/models";

interface UpdateRatingVariables {
  ratingId: number;
  body: UpdateRatingRequest;
}

export function useUpdateRatingMutation(memberId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ratingId, body }: UpdateRatingVariables) =>
      updateRating(ratingId, body),
    onSuccess: (response) => {
      queryClient.setQueryData<Rating[]>(
        ratingQueryKeys.member(memberId),
        (previous = []) =>
          previous.map((rating) =>
            rating.ratingId === response.result.ratingId
              ? response.result
              : rating,
          ),
      );
    },
  });
}
