import { useEffect, useState } from "react";
import axios from "axios";

export default function CaptchaCard() {
  const [captchaImg, setCaptchaImg] = useState(null);
  const [captchaId, setCaptchaId] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [points, setPoints] = useState(250);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMsg, setModalMsg] = useState("");
  const [modalType, setModalType] = useState("success"); // success | error

  const loadCaptcha = async () => {
    try {
      const res = await axios.get("http://localhost:8000/captcha");
      setCaptchaImg(res.data.image);
      setCaptchaId(res.data.id);
      setInputValue("");
    } catch (err) {
      console.error("Gagal load captcha:", err);
    }
  };

  const handleSubmit = async () => {
    try {
      const res = await axios.post("http://localhost:8000/verify", null, {
        params: {
          captcha_id: captchaId,
          answer: inputValue,
        },
      });

      if (res.data.success) {
        setPoints(points + 100); // kalau benar tambah 100 poin
        setModalType("success");
      } else {
        setPoints(points - 50); // kalau salah kurang 50 poin
        setModalType("error");
      }

      setModalMsg(res.data.msg);
      setModalOpen(true);
      loadCaptcha(); // refresh captcha setelah submit
    } catch (err) {
      console.error("Error verifikasi captcha:", err);
    }
  };

  useEffect(() => {
    loadCaptcha();
  }, []);

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-lg overflow-hidden relative">
      {/* Rewards Header */}
      <div className="flex items-center gap-4 p-5 border-b">
        <div className="text-pink-500 text-3xl">
          <i className="fa-solid fa-gift"></i>
        </div>
        <div>
          <p className="text-gray-700 text-sm">
            Isi captcha di bawah ini untuk mendapatkan points dan kupon acak!
          </p>
          <div className="flex gap-6 mt-3">
            <div className="flex flex-col items-center">
              <i className="fa-solid fa-coins text-yellow-500"></i>
              <span className="text-xs text-gray-500">Reward</span>
              <span className="font-semibold text-green-600">{points}</span>
            </div>
            <div className="flex flex-col items-center">
              <i className="fa-solid fa-ticket text-red-500"></i>
              <span className="text-xs text-gray-500">Kupon</span>
              <span className="font-semibold">Acak</span>
            </div>
          </div>
        </div>
      </div>

      {/* Captcha Card */}
      <div className="p-5 relative">
        {/* Captcha Image */}
        {captchaImg && (
          <img
            src={captchaImg}
            alt="captcha"
            className="mx-auto mb-3 rounded-lg shadow"
            width="220"
            height="80"
          />
        )}

        {/* Input + Refresh */}
        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <i className="fa-solid fa-shield-halved absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Masukkan Captcha"
              className="w-full pl-10 rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:ring-pink-400 focus:outline-none"
            />
          </div>
          <button
            onClick={loadCaptcha}
            className="px-3 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-600"
            title="Ganti Captcha"
          >
            <i className="fa-solid fa-rotate"></i>
          </button>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          className="w-full mt-4 py-2 rounded-lg bg-pink-500 text-white font-semibold hover:bg-pink-600"
        >
          <i className="fa-solid fa-check mr-2"></i>
          Submit
        </button>
      </div>

      {/* Modal Alert */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-80 text-center">
            <div
              className={`text-3xl mb-3 ${
                modalType === "success" ? "text-green-500" : "text-red-500"
              }`}
            >
              {modalType === "success" ? (
                <i className="fa-solid fa-circle-check"></i>
              ) : (
                <i className="fa-solid fa-circle-xmark"></i>
              )}
            </div>
            <p className="text-gray-700 mb-4">{modalMsg}</p>
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
