/**
 * Persistent top navigation bar shown on every page: a brand link back to
 * Home, plus links to the other top-level screens. Highlights whichever
 * page is currently active.
 */
import { NavLink } from 'react-router-dom';

/**
 * @param {object} props
 * @param {boolean} [props.isActive] - Whether this NavLink matches the current route.
 * @returns {string} The className to apply.
 */
function linkClassName({ isActive }) {
  return `nav-bar__link${isActive ? ' nav-bar__link--active' : ''}`;
}

/**
 * @returns {JSX.Element} The navigation bar.
 */
export default function NavBar() {
  return (
    <nav className="nav-bar" aria-label="Main">
      <NavLink to="/" end className="nav-bar__brand">
        <img src="/favicon.png" alt="" className="nav-bar__logo" />
        Cloudburst
      </NavLink>
      <div className="nav-bar__links">
        <NavLink to="/" end className={linkClassName}>
          Home
        </NavLink>
        <NavLink
          to="/editor"
          aria-label="Puzzle editor"
          className={({ isActive }) =>
            `nav-bar__icon-link${isActive ? ' nav-bar__icon-link--active' : ''}`
          }
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M19.14 12.94a7.14 7.14 0 0 0 .06-.94 7.14 7.14 0 0 0-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54c-.59.24-1.13.56-1.62.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.14 7.14 0 0 0-.06.94 7.14 7.14 0 0 0 .06.94L2.83 14.5a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.49.38 1.03.7 1.62.94l.36 2.54a.5.5 0 0 0 .5.42h3.84a.5.5 0 0 0 .5-.42l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64Zm-7.14 2.56a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"
            />
          </svg>
        </NavLink>
      </div>
    </nav>
  );
}
