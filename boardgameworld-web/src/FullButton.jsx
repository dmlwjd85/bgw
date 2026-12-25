import { fullIcon, fullLabel } from '../../shared/fullscreen.js';

/** 전체 화면 단추. 누름은 shared/fullscreen.js가 data-fullscreen을 보고 받는다. */
export default function FullButton({ className, list = false, children }) {
  return (
    <button type="button" className={className} data-fullscreen={list ? 'list' : ''} aria-label={fullLabel} title="전체 화면">
      <span className="fs-icon" dangerouslySetInnerHTML={{ __html: fullIcon }} />
      {children}
    </button>
  );
}
