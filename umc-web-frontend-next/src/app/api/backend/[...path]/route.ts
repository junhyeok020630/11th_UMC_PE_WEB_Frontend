type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxy(request: Request, { params }: RouteContext) {
  const { path } = await params;
  const endpoint = path.join("/");

  const allowed =
    (request.method === "POST" &&
      (endpoint === "members" || endpoint === "auth/login")) ||
    (request.method === "GET" &&
      ((endpoint === "members/me" || endpoint === "favorites") ||
        (path.length === 3 &&
          path[0] === "members" &&
          (path[1] === "email" || path[1] === "nickname")))) ||
    (request.method === "PATCH" && endpoint === "members/me");

  if (!allowed) {
    return Response.json({ message: "지원하지 않는 요청입니다." }, { status: 404 });
  }

  const backendUrl = process.env.BACKEND_API_URL;
  if (!backendUrl) {
    return Response.json({ message: "백엔드 주소 설정이 필요합니다." }, { status: 500 });
  }

  const target = new URL(
    path.map(encodeURIComponent).join("/"),
    `${backendUrl.replace(/\/+$/, "")}/`,
  );
  target.search = new URL(request.url).search;

  const headers = new Headers({ Accept: "application/json" });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("Authorization", authorization);

  const response = await fetch(target, {
    method: request.method,
    headers,
    body: request.method === "POST" ? await request.text() : undefined,
    cache: "no-store",
    redirect: "manual",
  });

  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export { proxy as GET, proxy as PATCH, proxy as POST };
