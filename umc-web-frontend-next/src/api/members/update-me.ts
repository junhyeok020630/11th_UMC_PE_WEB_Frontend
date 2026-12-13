import { authApi } from "@/api/auth-api";
import type { MemberInfo } from "./me";

export interface UpdateMeRequest {
  nickname: string;
}

interface UpdateMeResponse {
  isSuccess: boolean;
  code: string;
  message: string;
  result: MemberInfo;
}

export async function updateMe(body: UpdateMeRequest): Promise<MemberInfo> {
  const response = await authApi
    .patch("members/me", { json: body })
    .json<UpdateMeResponse>();

  return response.result;
}
