(() => {
  const button=document.getElementById('googleLoginButton');
  button.onclick=async()=>{
    button.disabled=true;
    await window.ConnectifiPasskeys?.stopAutofill();
    window.location.assign('/api/auth/google/start');
  };
  fetch('/api/auth/google/status',{credentials:'same-origin'}).then(response=>response.ok?response.json():{enabled:false}).then(data=>{button.hidden=!data.enabled;button.disabled=!data.enabled;document.getElementById('googleLinkPanel').hidden=!data.enabled;}).catch(()=>{button.hidden=true;});
  const codes={blocked:'This account cannot sign in right now. Try your password for details or contact an admin.',expired:'Google sign-in expired. Please try again.',cancelled:'Google sign-in was cancelled.',failed:'Google sign-in could not complete. You can use your password.',email:'Use a Gmail or Google Workspace account, or sign in with your password.',account:'Sign in with your password and link Google from Profile first.'};
  const linkButton = document.getElementById("googleLinkButton");
  const linkStatus = document.getElementById("googleLinkStatus");
  linkButton.onclick = async () => {
    linkButton.disabled = true;
    try {
      const result = await api("/api/auth/google/link", { method: "POST", json: {} });
      window.location.assign(result.url);
    } catch (error) {
      linkStatus.textContent = error.message;
      linkButton.disabled = false;
    }
  };
  const linkResult = new URL(location.href);
  if (linkResult.searchParams.has("google_link")) {
    linkStatus.textContent = linkResult.searchParams.get("google_link") === "linked"
      ? "Google account linked." : "Google linking could not complete. Check your saved email and try again after signing in with your password.";
    linkResult.searchParams.delete("google_link");
    history.replaceState(history.state, "", linkResult);
  }
  window.ConnectifiGoogleLogin={error(){const url=new URL(location.href),code=url.searchParams.get('google_error');if(!code)return '';url.searchParams.delete('google_error');history.replaceState(null,'',url.pathname+url.search+url.hash);return codes[code]||codes.failed;}};
})();
