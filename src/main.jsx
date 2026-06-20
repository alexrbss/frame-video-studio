import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const playlist = [
  { title: 'Big Buck Bunny', subtitle: 'Curta animado · 00:10', src: '/video-aurora.mp4', tone: '#d28b64' },
  { title: 'O urso', subtitle: 'Natureza · 00:12', src: '/video-horizonte.mp4', tone: '#718b73' },
  { title: 'Sintel', subtitle: 'Trailer · 00:52', src: '/video-viagem.mp4', tone: '#587890' }
];

const icons = {
  play: <path d="m8 5 11 7-11 7V5Z" />,
  pause: <><path d="M9 5v14"/><path d="M15 5v14"/></>,
  back: <><path d="m11 19-7-7 7-7"/><path d="M4 12h16"/></>,
  next: <><path d="m13 5 7 7-7 7"/><path d="M20 12H4"/></>,
  rewind: <><path d="m11 7-5 5 5 5"/><path d="m18 7-5 5 5 5"/></>,
  forward: <><path d="m13 7 5 5-5 5"/><path d="m6 7 5 5-5 5"/></>,
  volume: <><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18 6a8.5 8.5 0 0 1 0 12"/></>,
  upload: <><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/></>,
  expand: <><path d="M8 3H3v5"/><path d="m3 3 6 6"/><path d="M16 3h5v5"/><path d="m21 3-6 6"/><path d="M8 21H3v-5"/><path d="m3 21 6-6"/><path d="M16 21h5v-5"/><path d="m21 21-6-6"/></>,
  close: <><path d="m6 6 12 12"/><path d="M18 6 6 18"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  sliders: <><path d="M4 7h10"/><path d="M18 7h2"/><path d="M14 4v6"/><path d="M4 17h2"/><path d="M10 17h10"/><path d="M7 14v6"/></>
};

function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

const filters = [
  { id: 'normal', label: 'Original', css: 'none', color: '#e8eaed' },
  { id: 'mono', label: 'Sem cores', css: 'grayscale(1)', color: '#9ca0a8' },
  { id: 'red', label: 'Vermelho', css: 'sepia(1) saturate(4) hue-rotate(315deg)', color: '#e5635b' },
  { id: 'blue', label: 'Azul', css: 'sepia(1) saturate(3) hue-rotate(165deg)', color: '#5799dc' },
  { id: 'green', label: 'Verde', css: 'sepia(1) saturate(3) hue-rotate(80deg)', color: '#74a77b' },
  { id: 'gray', label: 'Cinza', css: 'grayscale(1) contrast(.72) brightness(1.1)', color: '#777b80' }
];

const fmt = (value) => {
  if (!Number.isFinite(value)) return '00:00';
  const m = Math.floor(value / 60);
  const s = Math.floor(value % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

function App() {
  const video = useRef(null);
  const fileInput = useRef(null);
  const [src, setSrc] = useState(playlist[0].src);
  const [filename, setFilename] = useState(playlist[0].title);
  const [activeVideo, setActiveVideo] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(.72);
  const [rate, setRate] = useState(1);
  const [filter, setFilter] = useState(filters[0]);
  const [focus, setFocus] = useState(false);
  const [mediaError, setMediaError] = useState(false);

  const togglePlay = async () => {
    if (!video.current) return;
    if (!video.current.paused) {
      video.current.pause();
      return;
    }
    try {
      await video.current.play();
      setMediaError(false);
    } catch {
      setMediaError(true);
    }
  };
  const seek = (amount) => {
    if (!video.current) return;
    video.current.currentTime = Math.max(0, Math.min(duration || 0, video.current.currentTime + amount));
  };
  const jump = (where) => {
    if (!video.current) return;
    video.current.currentTime = where === 'start' ? 0 : duration;
  };
  const selectVideo = (index, autoplay = false) => {
    const nextIndex = (index + playlist.length) % playlist.length;
    const item = playlist[nextIndex];
    setActiveVideo(nextIndex);
    setSrc(item.src);
    setFilename(item.title);
    setTime(0);
    setDuration(0);
    setPlaying(false);
    setMediaError(false);
    if (autoplay) setTimeout(() => video.current?.play().catch(() => setMediaError(true)), 0);
  };
  const changeVolume = (value) => {
    setVolume(value);
    if (video.current) video.current.volume = value;
  };
  const changeRate = (value) => {
    setRate(value);
    if (video.current) video.current.playbackRate = value;
  };
  const loadFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSrc(URL.createObjectURL(file));
    setFilename(file.name.replace(/\.[^.]+$/, ''));
    setActiveVideo(-1);
    setTime(0);
    setMediaError(false);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.matches('input, button')) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      if (e.code === 'ArrowLeft') seek(-10);
      if (e.code === 'ArrowRight') seek(10);
      if (e.key.toLowerCase() === 'f') setFocus(v => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return <div className={`app ${focus ? 'focus-mode' : ''}`}>
    <header>
      <a className="brand" href="#" aria-label="Frame início"><span className="brand-mark"><i/><i/><i/></span>FRAME</a>
      <div className="project-name"><span>PROJETO</span><strong>{filename}</strong></div>
      <button className="import-button" onClick={() => fileInput.current.click()}><Icon name="upload" size={17}/> Importar vídeo</button>
      <input ref={fileInput} type="file" accept="video/*" hidden onChange={loadFile}/>
    </header>

    <main>
      <section className="stage-section">
        <div className="section-heading">
          <div><span className="eyebrow">PRÉ-VISUALIZAÇÃO</span><h1>Seu vídeo, no seu ritmo.</h1></div>
          <button className="focus-button" onClick={() => setFocus(v => !v)}><Icon name={focus ? 'close' : 'expand'} size={18}/>{focus ? 'Sair do destaque' : 'Destacar player'}</button>
        </div>

        <div className="video-shell">
          <video ref={video} src={src} preload="metadata" playsInline style={{ filter: filter.css }} onClick={togglePlay}
            onLoadedMetadata={e => { setDuration(e.currentTarget.duration); e.currentTarget.volume = volume; e.currentTarget.playbackRate = rate; }}
            onCanPlay={() => setMediaError(false)} onError={() => setMediaError(true)} onEnded={() => selectVideo(activeVideo < 0 ? 0 : activeVideo + 1, true)}
            onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
          <div className="video-top"><span><i className="live-dot"/> EM EDIÇÃO</span><span className="filter-active">{filter.label}</span></div>
          {mediaError ? <div className="media-error"><strong>Não foi possível abrir este vídeo.</strong><span>Escolha outro arquivo em “Importar vídeo”.</span></div> :
            !playing && <button className="hero-play" onClick={togglePlay} aria-label="Reproduzir"><Icon name="play" size={34}/></button>}
          <div className="video-caption"><small>AGORA REPRODUZINDO</small><strong>{filename}</strong></div>
        </div>

        <div className="timeline-wrap">
          <div className="time-row"><span>{fmt(time)}</span><span>{fmt(duration)}</span></div>
          <input className="timeline" type="range" min="0" max={duration || 100} value={time} step=".01" onChange={e => { const v = +e.target.value; setTime(v); video.current.currentTime = v; }} style={{'--progress': `${duration ? (time / duration) * 100 : 0}%`}} aria-label="Posição do vídeo"/>
          <div className="ticks"><span>INÍCIO</span><i/><i/><i/><span>FIM</span></div>
        </div>

        <div className="transport">
          <button onClick={() => selectVideo(activeVideo <= 0 ? playlist.length - 1 : activeVideo - 1)} aria-label="Vídeo anterior"><Icon name="back"/></button>
          <button onClick={() => seek(-10)} aria-label="Retroceder 10 segundos"><Icon name="rewind"/><em>10</em></button>
          <button className="main-play" onClick={togglePlay} aria-label={playing ? 'Pausar' : 'Reproduzir'}><Icon name={playing ? 'pause' : 'play'} size={26}/></button>
          <button onClick={() => seek(10)} aria-label="Avançar 10 segundos"><Icon name="forward"/><em>10</em></button>
          <button onClick={() => selectVideo(activeVideo < 0 ? 0 : activeVideo + 1)} aria-label="Próximo vídeo"><Icon name="next"/></button>
        </div>
      </section>

      <aside>
        <div className="aside-title"><Icon name="sliders"/><div><span className="eyebrow">AJUSTES</span><h2>Controle fino</h2></div></div>

        <div className="panel playlist-panel">
          <div className="panel-label"><span>PLAYLIST</span><strong>03 VÍDEOS · COM SOM</strong></div>
          <div className="playlist">{playlist.map((item, index) => <button key={item.src} className={activeVideo === index ? 'active' : ''} onClick={() => selectVideo(index)}>
            <span className="video-number" style={{'--tone': item.tone}}>0{index + 1}</span>
            <span className="video-info"><strong>{item.title}</strong><small>{item.subtitle}</small></span>
            {activeVideo === index && <i className="playing-bars"><b/><b/><b/></i>}
          </button>)}</div>
        </div>

        <div className="panel">
          <div className="panel-label"><span>VOLUME</span><strong>{Math.round(volume * 100)}%</strong></div>
          <div className="slider-line"><Icon name="volume" size={18}/><input type="range" min="0" max="1" step=".01" value={volume} onChange={e => changeVolume(+e.target.value)} style={{'--progress': `${volume * 100}%`}}/></div>
        </div>

        <div className="panel">
          <div className="panel-label"><span>VELOCIDADE</span><strong>{rate}×</strong></div>
          <div className="speed-options">{[.5, 1, 1.5, 2].map(v => <button key={v} className={rate === v ? 'active' : ''} onClick={() => changeRate(v)}>{v}×</button>)}</div>
        </div>

        <div className="panel filter-panel">
          <div className="panel-label"><span>ATMOSFERA DE COR</span><strong>06 FILTROS</strong></div>
          <div className="filters">{filters.map(item => <button key={item.id} className={filter.id === item.id ? 'active' : ''} onClick={() => setFilter(item)}>
            <span className="swatch" style={{background: item.id === 'normal' ? 'linear-gradient(135deg,#d1b287,#35586d)' : item.color}}>{filter.id === item.id && <Icon name="check" size={15}/>}</span>
            <span>{item.label}</span>
          </button>)}</div>
        </div>

        <div className="shortcuts"><span>ATALHOS</span><p><kbd>ESPAÇO</kbd> play / pause</p><p><kbd>←</kbd><kbd>→</kbd> saltar 10s</p><p><kbd>F</kbd> destacar player</p></div>
      </aside>
    </main>
    <footer><span>FRAME / ESTÚDIO DE MOVIMENTO</span><span>Feito para ver diferente.</span></footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
