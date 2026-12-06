// Sites dispatch supplies trusted identity headers after ChatGPT sign-in.
export function requireSignIn(request) {
  if (request.headers.get("oai-authenticated-user-id") &&
      request.headers.get("oai-authenticated-user-email")) return null;
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
    return Response.json({error:"Please sign in with ChatGPT, then try again."},
      {status:401, headers:{"cache-control":"no-store"}});
  }
  const returnTo = url.pathname.startsWith("//") ? "/" : url.pathname + url.search;
  return new Response(null, {status:302, headers:{
    location:"/signin-with-chatgpt?return_to=" + encodeURIComponent(returnTo),
    "cache-control":"no-store"
  }});
}
