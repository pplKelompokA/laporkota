import axios from "axios";

export const sendWhatsApp = async (phone, message) => {
  await axios.post(
    "https://api.fonnte.com/send",
    {
      target: phone,
      message,
    },
    {
      headers: {
        Authorization: process.env.FONNTE_TOKEN,
      },
    }
  );
};