// صندوق التوقّع: القارئ يختار قبل أن يلمس أي منزلق، فيظهر الردّ على اختياره نفسه.
// لا "صح/خطأ" مجرّدًا: كل خيار يحمل سببَ اختياره برقم، وما دون الردّ يُقرأ بعده في المنحنى.
const box = document.getElementById("case-predict");
if (box) {
  box.hidden = false;
  const reply = box.querySelector("#case-reply");
  const opts = [...box.querySelectorAll("[data-case-opt]")];
  opts.forEach((btn) => {
    btn.addEventListener("click", () => {
      opts.forEach((b) => b.classList.remove("chosen"));
      btn.classList.add("chosen");
      box.dataset.verdict = btn.dataset.verdict || "";
      if (reply) {
        reply.textContent = btn.dataset.reply || "";
        reply.hidden = !btn.dataset.reply;
      }
    });
  });
}
