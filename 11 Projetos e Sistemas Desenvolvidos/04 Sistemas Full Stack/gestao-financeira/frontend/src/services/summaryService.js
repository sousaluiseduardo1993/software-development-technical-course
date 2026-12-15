import api from "./api";

export async function getSummary(params) {
  const { data } = await api.get("/summary", { params });
  return data;
}
