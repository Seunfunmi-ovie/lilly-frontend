import React, { useState } from "react";
import { Eye, EyeOff, Sparkles, Stethoscope, UserCheck } from "lucide-react";
import { PetAvatar } from "../components/PetAvatar";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  onToggleShow: () => void;
  placeholder?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  value,
  onChange,
  show,
  onToggleShow,
  placeholder = "At least 8 characters",
}) => (
  <div className="relative">
    <input
      id={id}
      type={show ? "text" : "password"}
      required
      minLength={8}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 py-2.5 pl-4 pr-11 text-sm focus:bg-white"
    />
    <button
      type="button"
      onClick={onToggleShow}
      aria-label={show ? "Hide password" : "Check password"}
      aria-pressed={show}
      className="absolute inset-y-0 right-1.5 my-auto flex h-8 w-8 items-center justify-center rounded-xl text-stone-500 transition hover:bg-orange-50 hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600"
    >
      {show ? (
        <EyeOff className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Eye className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  </div>
);

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [role, setRole] = useState<"owner" | "vet_doctor">("owner");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [region, setRegion] = useState("US");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const switchMode = (nextMode: "login" | "register" | "reset") => {
    setMode(nextMode);
    setPassword("");
    setNewPassword("");
    setShowPassword(false);
    setShowNewPassword(false);
    setResetToken("");
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else if (mode === "register") {
        const devVerifyToken = await register(
          name,
          email,
          password,
          region,
          role,
          licenseNumber,
          clinicName
        );
        if (devVerifyToken) {
          await api.verifyEmail(devVerifyToken);
        }
      } else if (mode === "reset") {
        if (!resetToken) {
          const res = await api.forgotPassword(email);
          if (res.dev_reset_token) {
            setResetToken(res.dev_reset_token);
            setNotice("We sent a reset token (pre-filled for local dev). Pick a cozy new password!");
          } else {
            setNotice(res.message);
          }
        } else {
          await api.resetPassword(resetToken, newPassword);
          switchMode("login");
          setNotice("Password updated! Come on back in.");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Oops — something tripped us up!");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 via-[#FFFBF5] to-amber-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-8 shadow-xl shadow-orange-900/5">
        <div className="mb-5 flex items-center justify-center gap-3">
          <PetAvatar species="dog" mood="up_to_date" size="md" />
          <PetAvatar species="cat" mood="up_to_date" size="md" />
        </div>

        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Your pet&apos;s pocket voice
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold text-stone-900">
            Welcome to Lilly!
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            So you never have to wonder, &ldquo;Wait, did anyone feed her yet?&rdquo;
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-orange-50/70 p-1 text-sm font-bold">
          {(["login", "register"] as const).map((tab) => {
            const isActive = mode === tab || (tab === "login" && mode === "reset");
            return (
              <button
                key={tab}
                type="button"
                onClick={() => switchMode(tab)}
                className={`rounded-xl py-2 transition ${
                  isActive ? "bg-white text-orange-700 shadow-sm" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {tab === "login" ? "Sign in" : "Join pack"}
              </button>
            );
          })}
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-800">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <span className="mb-1.5 block text-sm font-bold text-stone-700">I am signing up as</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("owner")}
                    className={`flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-extrabold transition ${
                      role === "owner"
                        ? "border-orange-500 bg-orange-50 text-orange-800"
                        : "border-stone-200 text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                    Pet Parent
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("vet_doctor")}
                    className={`flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-extrabold transition ${
                      role === "vet_doctor"
                        ? "border-teal-600 bg-teal-50 text-teal-800"
                        : "border-stone-200 text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    <Stethoscope className="h-4 w-4" aria-hidden="true" />
                    Vet Doctor
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-bold text-stone-700">
                  {role === "vet_doctor" ? "Doctor Name" : "What do your pets call you? (Your name)"}
                </label>
                <input
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === "vet_doctor" ? "e.g. Lilly" : "e.g. Oluwaseun"}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-4 py-2.5 text-sm focus:bg-white"
                />
              </div>

              {role === "vet_doctor" && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="licenseNumber" className="mb-1 block text-xs font-bold text-stone-700">
                      Vet License # *
                    </label>
                    <input
                      id="licenseNumber"
                      required
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      placeholder="VCN-40219"
                      className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="clinicName" className="mb-1 block text-xs font-bold text-stone-700">
                      Clinic Name
                    </label>
                    <input
                      id="clinicName"
                      value={clinicName}
                      onChange={(e) => setClinicName(e.target.value)}
                      placeholder="Lilly Vet Clinic"
                      className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-bold text-stone-700">
              Your email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="human@example.com"
              className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-4 py-2.5 text-sm focus:bg-white"
            />
          </div>

          {mode !== "reset" && (
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-bold text-stone-700">
                Secret passphrase
              </label>
              <PasswordInput
                id="password"
                value={password}
                onChange={setPassword}
                show={showPassword}
                onToggleShow={() => setShowPassword((prev) => !prev)}
              />
              {mode === "login" && (
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode("reset")}
                    className="rounded px-1 py-0.5 text-xs font-bold text-orange-700 hover:text-orange-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
            </div>
          )}

          {mode === "register" && (
            <div>
              <label htmlFor="region" className="mb-1 block text-sm font-bold text-stone-700">
                Region
              </label>
              <select
                id="region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50/60 px-4 py-2.5 text-sm"
              >
                <option value="US">United States (AAHA / AAFP / CAPC)</option>
                <option value="UK">United Kingdom (WSAVA / BSAVA)</option>
                <option value="NG">Nigeria / West Africa (WSAVA)</option>
                <option value="EU">European Union (WSAVA)</option>
                <option value="OTHER">Other / International (WSAVA)</option>
              </select>
            </div>
          )}

          {mode === "reset" && resetToken && (
            <>
              <div>
                <label htmlFor="resetToken" className="mb-1 block text-sm font-bold text-stone-700">
                  Reset Token
                </label>
                <input
                  id="resetToken"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full rounded-2xl border border-stone-200 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label htmlFor="newPassword" className="mb-1 block text-sm font-bold text-stone-700">
                  New Passphrase
                </label>
                <PasswordInput
                  id="newPassword"
                  value={newPassword}
                  onChange={setNewPassword}
                  show={showNewPassword}
                  onToggleShow={() => setShowNewPassword((prev) => !prev)}
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3 text-sm font-extrabold text-white shadow-md shadow-orange-500/20 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-50"
          >
            {busy
              ? "Sniffing around..."
              : mode === "login"
                ? "Let's check on the pets!"
                : mode === "register"
                  ? role === "vet_doctor"
                    ? "Open Vet Clinic Account"
                    : "Create our family hub"
                  : resetToken
                    ? "Save new passphrase"
                    : "Send reset token"}
          </button>

          {mode === "reset" && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="rounded px-1.5 py-0.5 text-xs font-bold text-orange-700 hover:text-orange-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
              >
                Back to sign in
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
