import axios from "axios"

const UnInterceptedAxios = axios.create({
  baseURL: "http://localhost:3000/api-med/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

export default UnInterceptedAxios;