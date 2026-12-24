// «Дальше» на слайде с книгой: тексты исчезают, книга закрывается, ложится в конверт и улетает вниз
const parcel = (() => {
  const page = document.getElementById('book-note'), $ = s => page.querySelector(s);
  let running = [];
  const play = (el, at, ms, frames, easing = 'ease-in-out') => {
    const a = el.animate(frames, { delay: at, duration: ms, easing, fill: 'both' });
    a.finished.catch(() => {});
    running.push(a);
    return a;
  };
  return {
    get busy() { return running.length > 0; },
    reset() { running.forEach(a => a.cancel()); running = []; page.classList.remove('sending'); },
    // drop — сколько пикселей слайда до нижнего края экрана
    send(drop, done) {
      const out = `translateY(${drop}px)`;
      page.classList.add('sending');
      // 1. Тексты и карандаш исчезают
      page.querySelectorAll(':scope > :is(p, h2)').forEach((el, i) => play(el, i * 40, 260, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-60px)' }], 'ease-in'));
      play($('.pen'), 0, 150, [{ opacity: 1 }, { opacity: 0 }]);
      // 2. Книга закрывается
      play($('.gift-inside'), 250, 280, [{ transform: 'translate(0px, 0px) scaleX(1)' }, { transform: 'translate(56px, 0px) scaleX(0)' }], 'ease-in');
      play($('.gift-cover'), 0, 1, [{ opacity: 0 }, { opacity: 0 }]);
      play($('.gift-cover'), 530, 480, [
        { opacity: 1, transform: 'translate(-280px, -29.4px) scaleX(0) skewY(-6deg)' },
        { opacity: 1, transform: 'translate(0px, 0px) scaleX(1) skewY(0deg)' }], 'ease-out');
      // 3. Снизу выезжает конверт, книга поднимается над ним и опускается внутрь
      page.querySelectorAll('.env').forEach(el => play(el, 1050, 750, [{ transform: out }, { transform: 'translateY(0px)' }], 'cubic-bezier(.2,.8,.3,1)'));
      play($('.book'), 1050, 1450, [
        { transform: 'translate(0px, 0px) rotate(0deg) scale(1)', easing: 'cubic-bezier(.4,0,.2,1)' },
        { transform: 'translate(-532px, -310px) rotate(-5deg) scale(.6)', offset: .52, easing: 'ease-in-out' },
        { transform: 'translate(-532px, -310px) rotate(0deg) scale(.6)', offset: .62, easing: 'cubic-bezier(.5,0,.4,1)' },
        { transform: 'translate(-532px, 195px) rotate(0deg) scale(.6)' }], 'linear');
      // 4. Клапан закрывается, сверху печать
      play($('.flap-open'), 2550, 200, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 'ease-in');
      play($('.flap-shut'), 2750, 240, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 'ease-out');
      play($('.seal'), 2960, 340, [{ transform: 'scale(0) rotate(-50deg)' }, { transform: 'scale(1) rotate(0deg)' }], 'cubic-bezier(.3,1.7,.5,1)');
      // 5. Конверт отправляется вниз
      play($('.parcel'), 3500, 850, [
        { transform: 'translateY(0px) rotate(0deg)', easing: 'ease-out' },
        { transform: 'translateY(-60px) rotate(-2deg)', offset: .32, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: `translateY(${drop}px) rotate(3deg)` }], 'linear').onfinish = done;
    },
  };
})();
