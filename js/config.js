/* Единственное место со ссылками на мессенджеры.
   Ники — заглушки. Когда появятся настоящие, менять только этот файл.
   Черновик сообщения подставится в Telegram (параметр text). */
(function () {
  var draft = "Хочу бесплатный разбор. Мой бизнес: ";
  window.KLIQ_LINKS = {
    tg: "https://t.me/USERNAME?text=" + encodeURIComponent(draft),
    vk: "https://vk.me/GROUP",
    max: "https://max.ru/USERNAME"
  };
})();
