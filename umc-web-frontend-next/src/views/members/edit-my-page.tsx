"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState, type SubmitEvent } from "react";
import { checkNicknameDuplicate } from "@/api/members/check-nickname-duplicate";
import { getMe } from "@/api/members/me";
import { useUpdateMeMutation } from "@/hooks/use-update-me-mutation";
import { useAuthStore } from "@/stores/auth-store";

const isNicknameLengthValid = (nickname: string) =>
  nickname.trim().length >= 2 && nickname.trim().length <= 12;

export function EditMyPage() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const updateMeMutation = useUpdateMeMutation();
  const [nickname, setNickname] = useState("");
  const [nicknameAvailability, setNicknameAvailability] = useState<
    boolean | null
  >(null);
  const [isCheckingNickname, setIsCheckingNickname] = useState(false);
  const [duplicateCheckError, setDuplicateCheckError] = useState(false);

  useEffect(() => {
    if (meQuery.data) {
      setNickname(meQuery.data.nickname);
      setNicknameAvailability(null);
    }
  }, [meQuery.data]);

  const profile = meQuery.data;
  const nicknameIsValid = isNicknameLengthValid(nickname);
  const nicknameIsUnchanged = profile?.nickname === nickname.trim();
  const canSubmit =
    Boolean(profile) &&
    nicknameIsValid &&
    !nicknameIsUnchanged &&
    nicknameAvailability === true &&
    !updateMeMutation.isPending;

  const handleCheckNickname = async () => {
    if (!nicknameIsValid || nicknameIsUnchanged || isCheckingNickname) return;

    setIsCheckingNickname(true);
    setNicknameAvailability(null);
    setDuplicateCheckError(false);

    try {
      const result = await checkNicknameDuplicate(nickname.trim());
      setNicknameAvailability(result.available);
    } catch {
      setDuplicateCheckError(true);
    } finally {
      setIsCheckingNickname(false);
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    updateMeMutation.mutate({ nickname: nickname.trim() });
  };

  if (meQuery.isPending) {
    return (
      <main className="flex w-full flex-1 items-center justify-center px-20 py-24 text-lg font-bold text-[#606774]">
        내 정보를 불러오는 중이에요.
      </main>
    );
  }

  if (meQuery.isError || !profile) {
    return (
      <main className="flex w-full flex-1 flex-col items-center justify-center gap-4 px-20 py-24 text-lg font-bold text-[#606774]">
        <p className="m-0">내 정보를 불러오지 못했어요. 다시 로그인해 주세요.</p>
        <Link
          className="flex h-[42px] items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-extrabold text-white no-underline"
          href="/login"
        >
          로그인
        </Link>
      </main>
    );
  }

  return (
    <main className="flex w-full flex-1 flex-col items-start gap-8 px-20 py-6">
      <div className="flex w-full items-center justify-between">
        <div className="flex flex-col items-start gap-[9px]">
          <h1 className="m-0 text-[31px] leading-[37px] font-bold tracking-[-1.24px] text-[#17191e]">
            내 정보 수정
          </h1>
          <p className="m-0 text-sm leading-[22.4px] font-normal text-[#606774]">
            닉네임을 변경할 수 있어요.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            className="flex h-[42px] items-center justify-center rounded-lg border border-[#e3e6eb] bg-white px-4 text-sm font-extrabold text-[#606774] no-underline"
            href="/my-page"
          >
            취소
          </Link>
          <button
            className="flex h-[42px] cursor-pointer items-center justify-center rounded-lg border border-white bg-[#2563eb] px-4 text-sm leading-normal font-extrabold text-white disabled:cursor-not-allowed disabled:bg-[#8eaff0]"
            type="submit"
            form="profile-form"
            disabled={!canSubmit}
          >
            {updateMeMutation.isPending ? "저장 중" : "변경사항 저장"}
          </button>
        </div>
      </div>

      <form
        className="flex w-full flex-1 items-start gap-11"
        id="profile-form"
        onSubmit={handleSubmit}
      >
        <section className="flex w-full items-start gap-11">
          <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-2 pt-2">
            <span className="flex size-[82px] items-center justify-center overflow-hidden rounded-full bg-[#e3e6eb]">
              <img className="size-12" src="/icons/person.svg" alt="" />
            </span>
            <strong className="text-[15px] leading-[18px] font-bold text-[#17191e]">
              프로필 이미지
            </strong>
            <p className="m-0 text-center text-[11px] leading-[16px] text-[#969da8]">
              프로필 이미지 변경은 지원하지 않아요.
            </p>
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-start gap-[17px]">
            <div className="flex w-full flex-col items-start gap-2">
              <label
                className="text-[13px] leading-4 font-extrabold text-[#17191e]"
                htmlFor="profile-nickname"
              >
                닉네임
              </label>
              <div className="flex min-h-12 w-full items-center gap-2 rounded-lg border border-[#e3e6eb] bg-white px-[13px] py-[14px] focus-within:border-[#2563eb]">
                <input
                  className="min-w-0 flex-1 border-0 bg-transparent px-0.5 py-px text-sm leading-[17px] text-[#17191e] outline-none"
                  id="profile-nickname"
                  type="text"
                  value={nickname}
                  minLength={2}
                  maxLength={12}
                  disabled={isCheckingNickname || updateMeMutation.isPending}
                  onChange={(event) => {
                    setNickname(event.target.value);
                    setNicknameAvailability(null);
                    setDuplicateCheckError(false);
                    updateMeMutation.reset();
                  }}
                />
                <button
                  className="shrink-0 cursor-pointer border-0 bg-transparent p-0 text-xs leading-[14px] font-extrabold text-[#2563eb] disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  disabled={
                    !nicknameIsValid ||
                    nicknameIsUnchanged ||
                    isCheckingNickname ||
                    updateMeMutation.isPending
                  }
                  onClick={handleCheckNickname}
                >
                  {isCheckingNickname
                    ? "확인 중"
                    : nicknameAvailability
                      ? "사용 가능"
                      : "중복 확인"}
                </button>
              </div>
              <p className="m-0 text-[11px] leading-[16px] text-[#969da8]">
                닉네임은 2~12자로 입력해 주세요.
              </p>
              {nicknameAvailability === false && (
                <p className="m-0 text-[11px] leading-[16px] text-[#d92d20]">
                  이미 사용 중인 닉네임입니다.
                </p>
              )}
              {duplicateCheckError && (
                <p className="m-0 text-[11px] leading-[16px] text-[#d92d20]">
                  중복 확인에 실패했어요. 다시 시도해 주세요.
                </p>
              )}
            </div>

            <div className="flex w-full flex-col items-start gap-2 pt-px">
              <label
                className="text-[13px] leading-4 font-extrabold text-[#17191e]"
                htmlFor="profile-email"
              >
                이메일
              </label>
              <div className="flex min-h-12 w-full items-center rounded-lg border border-[#e3e6eb] bg-[#f6f7f9] px-[13px] py-[14px]">
                <input
                  className="min-w-0 flex-1 border-0 bg-transparent px-0.5 py-px text-sm leading-[17px] text-[#606774] outline-none"
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  readOnly
                />
              </div>
              <p className="m-0 text-[11px] leading-[16px] text-[#969da8]">
                이메일 변경은 지원하지 않아요.
              </p>
            </div>

            {updateMeMutation.isError && (
              <p className="m-0 text-[12px] leading-[18px] text-[#d92d20]">
                저장하지 못했어요. 다시 시도해 주세요.
              </p>
            )}
            {updateMeMutation.isSuccess && (
              <p className="m-0 text-[12px] leading-[18px] text-[#16803c]">
                닉네임을 수정했습니다.
              </p>
            )}
          </div>
        </section>
      </form>

      <section className="flex w-full items-center justify-between rounded-[10px] border border-[#e3e6eb] bg-white p-5">
        <div className="flex flex-col items-start gap-1 text-[#606774]">
          <h2 className="m-0 text-sm leading-[17px] font-bold">회원 탈퇴</h2>
          <p className="m-0 text-[11px] leading-[16.5px]">
            현재 회원 탈퇴 기능은 지원하지 않아요.
          </p>
        </div>
        <button
          className="flex h-[42px] cursor-not-allowed items-center justify-center rounded-lg border border-[#e3e6eb] bg-[#f6f7f9] px-4 text-sm leading-normal font-extrabold text-[#969da8]"
          type="button"
          disabled
        >
          회원 탈퇴
        </button>
      </section>
    </main>
  );
}
