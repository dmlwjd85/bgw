import { comingSoon, games } from './games.js';
import './hub.css';

function CardArt({ images }) {
  if (!images?.length) return null;
  return (
    <>
      <img className="card-art" src={images[0]} alt="" />
      {images[1] ? <img className="card-art-side" src={images[1]} alt="" /> : null}
      <span className="card-shade" />
    </>
  );
}

function CardCopy({ game, action }) {
  return (
    <span className="card-copy">
      <span className="card-name">{game.name}</span>
      <span className="card-blurb">{game.blurb}</span>
      <span className="card-meta">{game.meta}</span>
      <span className="card-go">{action}</span>
    </span>
  );
}

export default function Hub() {
  return (
    <main className="hub">
      <header className="hub-head">
        <p className="hub-kicker">삼봉초 6학년</p>
        <h1>보드게임 월드</h1>
      </header>
      <div className="hub-grid">
        {games.map((game) => (
          <a key={game.id} className={`card card-${game.theme || 'mansion'}`} href={game.href}>
            <CardArt images={game.images} />
            <CardCopy game={game} action="시작하기" />
          </a>
        ))}
        <div className="card card-soon" aria-disabled="true">
          <CardCopy game={comingSoon} action="곧 열려요" />
        </div>
      </div>
      <footer className="hub-foot">
        <a className="hub-classic" href="#classic">우노 · 침묵의 1to100</a>
        <p className="hub-credit">글꼴 둥근모꼴 · 김중태 · Public Domain</p>
      </footer>
    </main>
  );
}
