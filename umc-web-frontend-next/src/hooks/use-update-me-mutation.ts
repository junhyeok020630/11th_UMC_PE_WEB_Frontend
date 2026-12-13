import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMe } from "@/api/members/update-me";

export function useUpdateMeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMe,
    onSuccess: (memberInfo) => {
      queryClient.setQueryData(["members", "me"], memberInfo);
    },
  });
}
