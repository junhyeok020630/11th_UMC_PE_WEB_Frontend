"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { favoriteQueryKeys } from "@/api/favorites/favorite-query-keys";
import { getFavoriteStatus } from "@/api/favorites/get-favorite-status";
import { getFavorites } from "@/api/favorites/get-favorites";
import { useCreateFavoriteMutation } from "@/hooks/use-create-favorite-mutation";
import { useDeleteFavoriteMutation } from "@/hooks/use-delete-favorite-mutation";
import { useAuthStore } from "@/stores/auth-store";
import { getMemberIdFromAccessToken } from "@/utils/auth/get-member-id-from-access-token";
import { cn } from "@/utils/cn";

interface BookmarkButtonProps {
  movieId: number;
  movieTitle: string;
  variant?: "card" | "action";
  statusSource?: "list" | "detail";
}

export function BookmarkButton({
  movieId,
  movieTitle,
  variant = "card",
  statusSource = "list",
}: BookmarkButtonProps) {
  const router = useRouter();
  const accessToken = useAuthStore((state) => state.accessToken);
  const memberId = getMemberIdFromAccessToken(accessToken);
  const isAuthenticated = Boolean(accessToken && memberId !== null);

  const favoritesQuery = useQuery({
    queryKey: favoriteQueryKeys.list(memberId ?? 0),
    queryFn: getFavorites,
    enabled: isAuthenticated && statusSource === "list",
    retry: false,
  });
  const favoriteStatusQuery = useQuery({
    queryKey: favoriteQueryKeys.status(memberId ?? 0, movieId),
    queryFn: () => getFavoriteStatus(movieId),
    enabled: isAuthenticated && statusSource === "detail",
    retry: false,
  });
  const createMutation = useCreateFavoriteMutation(memberId ?? 0);
  const deleteMutation = useDeleteFavoriteMutation(memberId ?? 0);

  const isBookmarked =
    statusSource === "detail"
      ? (favoriteStatusQuery.data?.isFavorite ?? false)
      : (favoritesQuery.data?.some((favorite) => favorite.movieId === movieId) ??
        false);
  const queryError =
    statusSource === "detail"
      ? favoriteStatusQuery.isError
      : favoritesQuery.isError;
  const isQueryPending =
    isAuthenticated &&
    (statusSource === "detail"
      ? favoriteStatusQuery.isPending
      : favoritesQuery.isPending);
  const isPending =
    isQueryPending || createMutation.isPending || deleteMutation.isPending;
  const label = isBookmarked ? "즐겨찾기 해제" : "즐겨찾기 추가";

  const handleClick = () => {
    if (!isAuthenticated || memberId === null) {
      router.push("/login");
      return;
    }

    if (queryError) {
      alert("즐겨찾기 정보를 불러오지 못했어요. 다시 시도해 주세요.");
      return;
    }
    if (isPending) return;

    const callbacks = {
      onSuccess: (response: { message: string }) => alert(response.message),
      onError: () => alert("즐겨찾기 저장에 실패했어요. 다시 시도해 주세요."),
    };

    if (isBookmarked) {
      deleteMutation.mutate(movieId, callbacks);
    } else {
      createMutation.mutate({ movieId }, callbacks);
    }
  };

  return (
    <button
      className={cn(
        "flex cursor-pointer items-center justify-center rounded-lg border border-white text-white",
        variant === "card" &&
          "absolute top-[10px] right-[10px] size-[34px] bg-[#17191e] p-0",
        variant === "card" && isBookmarked && "border-[#2563eb] bg-[#2563eb]",
        variant === "action" &&
          "h-[42px] gap-2 bg-[#2563eb] px-4 text-sm leading-normal font-extrabold",
        isPending && "cursor-not-allowed opacity-60",
      )}
      type="button"
      aria-label={`${movieTitle} ${label}`}
      aria-pressed={isBookmarked}
      disabled={isPending}
      onClick={handleClick}
    >
      <img
        className={cn("invert", variant === "card" ? "size-6" : "size-4")}
        src={isBookmarked ? "/icons/bookmark.svg" : "/icons/bookmark-outline.svg"}
        alt=""
      />
      {variant === "action" &&
        (isPending ? "확인 중" : isBookmarked ? "즐겨찾기 해제" : "즐겨찾기")}
    </button>
  );
}
