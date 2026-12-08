import AuthLayout from "../components/AuthLayout";
import React, { useState, useEffect } from "react";
import { login, confirmOtp, resendOtp } from "../service/AuthService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import {
  Alert,
  CircularProgress,
  TextField,
  Snackbar,
  Button,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import type { SnackbarCloseReason } from "@mui/material";

const Login = () => {
  // states
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [otp, setOtp] = useState("");
  const [otpRequired, setOtpRequired] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [reconnectionCoolDown, setReconnectionCooldown] = useState(0);
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (reconnectionCoolDown > 0){
      timer = setInterval(()=>{
        setReconnectionCooldown((prev)=> prev - 1);
      }, 1000)
    }
    return ()=> clearInterval(timer);
  }, [reconnectionCoolDown])

  const handleClose = (_: unknown, reason?: SnackbarCloseReason) => {
    if (reason === "clickaway") {
      return;
    }

    setOpen(false);
  };
  const action = (
    <React.Fragment>
      <Button color="secondary" size="small" onClick={handleClose}>
        UNDO
      </Button>
      <IconButton
        size="small"
        aria-label="close"
        color="inherit"
        onClick={handleClose}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </React.Fragment>
  );

  // functions
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await login(formData);

      if (response.statusCode && response.statusCode !== 200) {
        setError("Email ou mot de passe incorrect");
        setOpen(true);
        return;
      }

      if (response) {
        setOtpRequired(true);
        setSessionId(response.loginSession);
        setResendCooldown(120);
        setReconnectionCooldown(240);
      }
    } catch (err: any) {
      if (err?.response?.data?.statusCode === 401) {
        setError("Email ou mot de passe incorrect");
        setOpen(true);
        return;
      }
      else if (err?.response?.data?.statusCode === 403) {
        setError("Votre compte a été desactivé.");
        setOpen(true);
        return;
      }
      setError("Erreur de connexion.");
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await confirmOtp(sessionId, otp);
      if (response.message) {
        authLogin(response.email, response.roleId);
        navigate("/");
      }
    } catch (err: any) {
      if (err?.response?.data?.statusCode === 401) {
        setError("Code otp incorrect ou session expirée");
        setOpen(true);
        return;
      }
      setError("Erreur de connexion.");
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const resetToLogin = () => {
    setOtpRequired(false);
    setOtp("");
    setSessionId("");
    setError("");
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      await resendOtp(sessionId);
      setResendCooldown(120); // Start 120-second (2 minutes) cooldown 
      setReconnectionCooldown(60); // Start 120-second (2 minutes) cooldown 
    } catch (err: any) {
      if (err?.response?.data?.statusCode === 401) {
        setError("Veuillez patienter 2 mn");
        setOpen(true);
        return;
      }
      setError("Erreur lors du renvoi du code.");
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form
        onSubmit={otpRequired ? handleOtpSubmit : handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md w-80"
      >
        <h2 className="text-xl font-semibold mb-4 text-center">Connexion</h2>
        {loading ? (
          <div className="flex justify-center py-8">
            <CircularProgress />
          </div>
        ) : otpRequired ? (
          <>
            <div className="text-sm text-blue-700 bg-blue-50 p-3 rounded mb-4">
              Code de vérification envoyé par email (expire dans 10 minutes)
            </div>

            <TextField
              label="Code OTP"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value);
                if (error) setError("");
              }}
              inputProps={{ maxLength: 4, pattern: "[0-9]{4}" }}
              fullWidth
              placeholder="0000"
              margin="normal"
            />

            <button
              type="submit"
              disabled={otp.length !== 4}
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 mb-2 hover:cursor-pointer mt-2"
            >
              Confirmer
            </button>


            <div className="text-center mt-2">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0}
                className="w-full bg-blue-600 text-white py-1 rounded hover:bg-blue-700 disabled:bg-gray-400 mb-2 hover:cursor-pointer mt-2"
              >
                {resendCooldown > 0
                  ? `Renvoyer le code dans ${resendCooldown}s`
                  : "Renvoyer le code"}
              </button>
            </div>
            <button
              type="button"
              onClick={resetToLogin}
              disabled={reconnectionCoolDown > 0}
              className="w-full bg-blue-600 text-white py-1 rounded hover:bg-blue-700 disabled:bg-gray-400 mb-2 hover:cursor-pointer "
            >
              {reconnectionCoolDown > 0 
                ? `Retourner à la connexion dans ${reconnectionCoolDown}s`
                :  `Retourner à la connexion`

              }
            </button>
          </>
        ) : (
          <>
            <TextField
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="votre.email@exemple.com"
              required
              fullWidth
              margin="normal"
            />

            <TextField
              label="Mot de passe"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Votre mot de passe"
              required
              fullWidth
              margin="normal"
            />

            <button
              type="submit"
              disabled={!formData.email || !formData.password}
              className="w-full bg-yellow-300 text-blue-600 py-2 rounded hover:bg-yellow-400 disabled:bg-gray-200 font-medium hover:cursor-pointer mt-3"
            >
              Se connecter
            </button>
          </>
        )}
      </form>
      <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        action={action}
      >
        <Alert onClose={handleClose} severity="error" sx={{ width: "100%" }}>
          {error}
        </Alert>
      </Snackbar>
    </AuthLayout>
  );
};

export default Login;
