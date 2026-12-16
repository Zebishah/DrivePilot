const backendAuth =
  import.meta.env.VITE_APP_AUTH_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:4000";
const productionHostname = "drive-pilot-topaz.vercel.app";

function googleAuthUrl() {
  if (window.location.hostname === productionHostname) return "/auth/google";
  return `${backendAuth.replace(/\/+$/, "")}/auth/google`;
}

export default function GoogleAuthLink() {
  return (
    <div className="dsp-auth-social">
      <a href={googleAuthUrl()}>
        <img src="/auth/google_logo.png" alt="" />
        Continue with Google
      </a>
    </div>
  );
}
