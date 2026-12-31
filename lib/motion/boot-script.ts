// Runs during HTML parse so html[data-motion] is right before first paint. Mirrors store.ts.
export const bootScript = `(function(){var d=document.documentElement,m,e;try{m=localStorage.getItem('aperture:motion');e=localStorage.getItem('aperture:enable3d')}catch(x){}
d.dataset.motion=(m==='full'||m==='reduced')?m:(matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':'full');if(e==='1')d.dataset.enable3d='true'})()`;
