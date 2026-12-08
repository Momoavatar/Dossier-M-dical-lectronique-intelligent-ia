import UnInterceptedAxios from "../api/UnInterceptedAxios";

interface Credentials {
  email: string;
  password: string;
}

export const login = async (credentials: Credentials) => {
  const response = await UnInterceptedAxios.post("/auth/login", credentials);
  return response?.data;
};

export const confirmOtp = async (sessionId: string, otp: string) => {
  const otpData = {
    loginSessionId: sessionId,
    code: otp,
  };
  const response = await UnInterceptedAxios.post("/auth/confirm", otpData);
  return response?.data;
};

export const resendOtp = async (sessionId: string) => {
  const resendData = {
    loginSessionId: sessionId
  };
  const response = await UnInterceptedAxios.post("/auth/resend-otp", resendData);
  return response?.data;
}
